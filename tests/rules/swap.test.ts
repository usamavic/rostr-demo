import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { autoMap, parseRows, readTable } from "../../src/import/parse";
import {
  analyzeSwaps,
  applySwap,
  applySwapToSession,
  createSwapSession,
  MAX_SUGGESTIONS,
  runRules,
  suggestSwaps,
  undoLastSwap,
  type Flag,
  type RuleRow,
} from "../../src/rules";

const DIR = "tests/rosters";

async function load(name: string) {
  const table = await readTable(new File([readFileSync(`${DIR}/${name}`, "utf8")], name));
  const parsed = parseRows(table, autoMap(table.headers));
  expect(parsed.errors).toEqual([]);
  return parsed.rows;
}

const key = (f: Flag) => [f.ruleId, f.date, f.shift, f.position, f.staff_id ?? "-"].join("|");

async function check(file: string, ruleId: string, edit: (r: RuleRow[]) => RuleRow[] = (r) => r) {
  const rows = edit(await load(file));
  const before = runRules(rows);
  const target = before.find((f) => f.ruleId === ruleId)!;
  expect(target).toBeDefined();

  const analysis = analyzeSwaps(rows, target);
  const picks = analysis.candidates;
  expect(picks.length).toBeGreaterThan(0);
  expect(picks.length).toBeLessThanOrEqual(MAX_SUGGESTIONS);
  expect(MAX_SUGGESTIONS).toBe(3);
  expect(analysis.blockingReasons).toEqual([]);

  const baseKeys = new Set(before.map(key));
  for (const p of picks) {
    expect(p.staff_id).not.toBe(target.staff_id);
    const person = rows.find((r) => r.staff_id === p.staff_id)!;
    // strict qualification gate
    expect(p.qualified).toBe(true);
    expect(person.qualifications).toContain(target.position);
    expect(p.newFlagsCount).toBe(0);
    // apply independently and re-run the full engine
    const after = runRules(applySwap(rows, target, person));
    expect(after.filter((f) => !baseKeys.has(key(f)))).toEqual([]); // 0 new flags
    expect(
      after.some(
        (f) => f.ruleId === ruleId && f.date === target.date && f.shift === target.shift && f.position === target.position,
      ),
    ).toBe(false); // target fixed
    expect(after.length).toBeLessThan(before.length);
    expect(p.reason).toMatch(/0 new problems/);
    expect(p.name.length).toBeGreaterThan(0);
    expect(p.restHours).toBeGreaterThanOrEqual(12);
  }

  // strict ranking: (1) same position & qualified first, (2) most rest hours
  const tier = (c: (typeof picks)[number]) => (c.samePosition && c.qualified ? 0 : 1);
  for (let i = 1; i < picks.length; i++) {
    const a = picks[i - 1];
    const b = picks[i];
    expect(tier(a)).toBeLessThanOrEqual(tier(b));
    if (tier(a) === tier(b)) expect(a.restHours).toBeGreaterThanOrEqual(b.restHours);
  }
  return { rows, target, picks };
}

describe("safe swap suggestions", () => {
  it("R01_short_rest.csv: honestly reports no safe swap when all qualified staff are blocked, with clear blocking reasons", async () => {
    const rows = await load("R01_short_rest.csv");
    const before = runRules(rows);
    const target = before.find((f) => f.ruleId === "R01")!;
    expect(target.staff_id).toBe("S21");

    const analysis = analyzeSwaps(rows, target);
    expect(analysis.candidates).toEqual([]);
    expect(analysis.qualifiedEvaluated).toBeGreaterThan(0);
    expect(analysis.blockingReasons.length).toBeGreaterThanOrEqual(2);
    expect(analysis.blockingReasons.length).toBeLessThanOrEqual(3);
    expect(analysis.blockingReasons.map((b) => b.code)).toContain("R06");
    expect(analysis.blockingReasons.map((b) => b.code)).toContain("R01");

    // independent check: every qualified person creates a new flag or leaves the problem
    const baseKeys = new Set(before.map(key));
    const qualifiedPeople = [...new Map(rows.map((r) => [r.staff_id, r])).values()].filter(
      (p) => p.staff_id !== target.staff_id && p.qualifications.includes(target.position),
    );
    for (const p of qualifiedPeople) {
      const after = runRules(applySwap(rows, target, p));
      const stillBad = after.some((f) => f.ruleId === "R01" && f.date === target.date && f.position === target.position);
      expect(after.some((f) => !baseKeys.has(key(f))) || stillBad).toBe(true);
    }
  });

  it("R01_short_rest.csv (when a qualified colleague has capacity): suggests only qualified 0-new-flag swaps", async () => {
    // Free up S26 (qualified for Transfer Desk) on 2026-01-13 and 2026-01-14 so they have rest and weekly capacity
    const freeS26 = (rows: RuleRow[]) =>
      rows.filter((r) => !(r.staff_id === "S26" && (r.date === "2026-01-13" || r.date === "2026-01-14")));
    const { picks } = await check("R01_short_rest.csv", "R01", freeS26);
    expect(picks.map((p) => p.staff_id)).toContain("S26");
    expect(picks.every((p) => p.qualified)).toBe(true);
  });

  it("R03_unqualified.csv: real file has NO safe swap and returns clear blocking reasons", async () => {
    const rows = await load("R03_unqualified.csv");
    const before = runRules(rows);
    const target = before.find((f) => f.ruleId === "R03")!;
    const analysis = analyzeSwaps(rows, target);
    expect(analysis.candidates).toEqual([]);
    expect(suggestSwaps(rows, target)).toEqual([]);
    expect(analysis.blockingReasons.length).toBeGreaterThanOrEqual(1);
    expect(analysis.blockingReasons.length).toBeLessThanOrEqual(3);
    // independent check: brute force over every person, each one creates a new flag or leaves the problem
    const baseKeys = new Set(before.map(key));
    const people = [...new Map(rows.map((r) => [r.staff_id, r])).values()].filter((p) => p.staff_id !== target.staff_id);
    for (const p of people) {
      const after = runRules(applySwap(rows, target, p));
      const stillBad = after.some((f) => f.ruleId === "R03" && f.date === target.date && f.position === target.position);
      expect(after.some((f) => !baseKeys.has(key(f))) || stillBad).toBe(true);
    }
  });

  it("R03_unqualified.csv (S28 given one day off, in memory): only qualified people suggested", async () => {
    const firstS28 = (rows: RuleRow[]) => {
      const i = rows.findIndex((r) => r.staff_id === "S28");
      return rows.filter((_, j) => j !== i);
    };
    const { picks } = await check("R03_unqualified.csv", "R03", firstS28);
    expect(picks.map((p) => p.staff_id)).toContain("S28");
    expect(picks.every((p) => p.qualified)).toBe(true);
    expect(picks.map((p) => p.staff_id)).not.toContain("S08");
  });

  it("R05_uncovered_position.csv: uncovered shift gets safe qualified swaps (same position first)", async () => {
    const { target, picks } = await check("R05_uncovered_position.csv", "R05");
    expect(target.staff_id).toBeNull();
    expect(target.position).toBe("Check-out");
    expect(picks[0].samePosition).toBe(true);
    expect(picks[0].qualified).toBe(true);
  });

  it("returns an empty list with blocking reasons when nobody can take the shift safely", async () => {
    const rows = await load("R05_uncovered_position.csv");
    const target = runRules(rows).find((f) => f.ruleId === "R05")!;
    const singleShift = rows.filter((r) => r.date === target.date && r.shift === target.shift);
    const analysis = analyzeSwaps(singleShift, target);
    expect(analysis.candidates).toEqual([]);
    expect(analysis.blockingReasons.length).toBeGreaterThanOrEqual(1);
    expect(analysis.blockingReasons.map((b) => b.code)).toContain("R04");
  });

  it("session log records applied swaps and 1-click Undo restores exact previous roster state", async () => {
    const rows = await load("R05_uncovered_position.csv");
    const beforeFlags = runRules(rows);
    const target = beforeFlags.find((f) => f.ruleId === "R05")!;
    const picks = suggestSwaps(rows, target);
    expect(picks.length).toBeGreaterThan(0);

    const chosen = picks[0];
    const person = rows.find((r) => r.staff_id === chosen.staff_id)!;

    const initial = createSwapSession(rows);
    const afterApply = applySwapToSession(initial, target, person);

    expect(afterApply.history).toHaveLength(2);
    expect(afterApply.swapLog).toHaveLength(1);
    expect(afterApply.swapLog[0]).toMatchObject({
      date: target.date,
      shift: target.shift,
      position: target.position,
      ruleResolved: "R05",
      replacedStaffId: null,
      replacedStaffName: null,
      replacementStaffId: person.staff_id,
      replacementStaffName: person.name,
    });
    expect(runRules(afterApply.history[1])).toEqual([]);

    const afterUndo = undoLastSwap(afterApply);
    expect(afterUndo.history).toHaveLength(1);
    expect(afterUndo.swapLog).toEqual([]);
    expect(afterUndo.history[0]).toEqual(rows);
    expect(runRules(afterUndo.history[0])).toEqual(beforeFlags);
  });
});
