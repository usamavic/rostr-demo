import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { autoMap, parseRows, readTable } from "../../src/import/parse";
import { runRules, applySwap, suggestSwaps, type Flag, type RuleRow } from "../../src/rules";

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

  const picks = suggestSwaps(rows, target);
  expect(picks.length).toBeGreaterThan(0);
  expect(picks.length).toBeLessThanOrEqual(5);

  const baseKeys = new Set(before.map(key));
  for (const p of picks) {
    expect(p.staff_id).not.toBe(target.staff_id);
    const person = rows.find((r) => r.staff_id === p.staff_id)!;
    // apply independently and re-run the full engine
    const after = runRules(applySwap(rows, target, person));
    expect(after.filter((f) => !baseKeys.has(key(f)))).toEqual([]); // 0 new flags
    expect(after.some((f) => f.ruleId === ruleId && f.date === target.date && f.shift === target.shift && f.position === target.position)).toBe(false); // target fixed
    expect(after.length).toBeLessThan(before.length);
    expect(p.reason).toMatch(/0 rule breaks/);
    expect(p.name.length).toBeGreaterThan(0);
    expect(p.restHours).toBeGreaterThanOrEqual(12);
  }

  // ranking: tier first, then rest hours (high to low)
  const tier = (c: (typeof picks)[number]) => (c.samePosition && c.qualified ? 0 : c.qualified ? 1 : 2);
  for (let i = 1; i < picks.length; i++) {
    const a = picks[i - 1];
    const b = picks[i];
    expect(tier(a)).toBeLessThanOrEqual(tier(b));
    if (tier(a) === tier(b)) expect(a.restHours).toBeGreaterThanOrEqual(b.restHours);
  }
  return { rows, target, picks };
}

describe("safe swap suggestions", () => {
  it("R01_short_rest.csv: conflicting shift gets safe swaps", async () => {
    const { target } = await check("R01_short_rest.csv", "R01");
    expect(target.staff_id).toBe("S21");
  });

  it("R03_unqualified.csv: real file has NO safe swap (everyone qualified is at 40h+ or resting) and engine proves it", async () => {
    const rows = await load("R03_unqualified.csv");
    const before = runRules(rows);
    const target = before.find((f) => f.ruleId === "R03")!;
    expect(suggestSwaps(rows, target)).toEqual([]);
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

  it("R05_uncovered_position.csv: uncovered shift gets safe swaps", async () => {
    const { target } = await check("R05_uncovered_position.csv", "R05");
    expect(target.staff_id).toBeNull();
    expect(target.position).toBe("Check-out");
  });

  it("returns an empty list when nobody can take the shift safely", async () => {
    const rows = await load("R05_uncovered_position.csv");
    const target = runRules(rows).find((f) => f.ruleId === "R05")!;
    const nobody = suggestSwaps(rows.filter((r) => r.date === target.date && r.shift === target.shift), target);
    // everyone in that shift is already working it, so double booking blocks all of them
    expect(nobody).toEqual([]);
  });
});
