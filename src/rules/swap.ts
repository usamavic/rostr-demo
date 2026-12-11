import defaultConfig from "../../rules.config.json";
import { interval, runRules, type Flag, type RuleRow, type RulesConfig } from "./engine";

export interface SwapCandidate {
  staff_id: string;
  name: string;
  /** Home position = the position this person works most in the roster. */
  position: string;
  /** Hours of rest before/after the shift (the smaller of the two). Capped at REST_LOOKUP_HOURS. */
  restHours: number;
  /** Holds the target position in their qualifications. */
  qualified: boolean;
  /** Home position equals the target position. */
  samePosition: boolean;
  reason: string;
}

export const MAX_SUGGESTIONS = 5;
/** If a person has no other shift nearby, rest is reported as this (one week). Display only, not a rule. */
export const REST_LOOKUP_HOURS = 168;

const HOUR = 3_600_000;
const flagKey = (f: Flag) => [f.ruleId, f.date, f.shift, f.position, f.staff_id ?? "-"].join("|");

/** Roster without the target's current assignee (if any). */
function withoutTarget(rows: RuleRow[], target: Flag): RuleRow[] {
  if (target.staff_id === null) return rows;
  const i = rows.findIndex(
    (r) =>
      r.staff_id === target.staff_id && r.date === target.date && r.shift === target.shift && r.position === target.position,
  );
  return i < 0 ? rows : rows.filter((_, j) => j !== i);
}

/** The row that the candidate would work. Uses the original row's times when replacing, else the config shift times. */
function slotFor(
  rows: RuleRow[],
  target: Flag,
  person: { staff_id: string; name: string; qualifications: string[] },
  config: RulesConfig,
): RuleRow {
  const original = rows.find(
    (r) =>
      r.staff_id === target.staff_id && r.date === target.date && r.shift === target.shift && r.position === target.position,
  );
  const times = config.shifts[target.shift as keyof RulesConfig["shifts"]];
  return {
    date: target.date,
    staff_id: person.staff_id,
    name: person.name,
    position: target.position,
    qualifications: person.qualifications,
    shift: target.shift as RuleRow["shift"],
    start: original?.start ?? times.start,
    end: original?.end ?? times.end,
  };
}

/** Put `staff_id` into the target slot (removing the old assignee). Returns a new array. */
export function applySwap(
  rows: RuleRow[],
  target: Flag,
  staff: { staff_id: string; name: string; qualifications: string[] },
  config: RulesConfig = defaultConfig,
): RuleRow[] {
  return [...withoutTarget(rows, target), slotFor(rows, target, staff, config)];
}

function homePosition(list: RuleRow[]): string {
  const counts = new Map<string, number>();
  for (const r of list) counts.set(r.position, (counts.get(r.position) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
}

function restAround(others: RuleRow[], slot: RuleRow): number {
  const s = interval(slot);
  let best = REST_LOOKUP_HOURS;
  for (const o of others) {
    const i = interval(o);
    const gap = i.end <= s.start ? (s.start - i.end) / HOUR : i.start >= s.end ? (i.start - s.end) / HOUR : 0;
    if (gap < best) best = gap;
  }
  return Math.round(best * 100) / 100;
}

/**
 * Find up to 5 staff who can take the target shift with ZERO new rule breaks.
 * `target` is a flag from runRules (a conflicting shift, or an R05 uncovered slot).
 * Every candidate is checked by running the full engine (R01-R07) on the changed roster.
 */
export function suggestSwaps(
  rows: RuleRow[],
  target: Flag,
  config: RulesConfig = defaultConfig,
  limit: number = MAX_SUGGESTIONS,
): SwapCandidate[] {
  const baseline = new Set(runRules(rows, config).map(flagKey));
  const remaining = withoutTarget(rows, target);

  // one entry per person
  const people = new Map<string, RuleRow[]>();
  for (const r of rows) people.set(r.staff_id, [...(people.get(r.staff_id) ?? []), r]);

  const found: SwapCandidate[] = [];
  for (const [staff_id, list] of people) {
    if (staff_id === target.staff_id) continue;
    const last = list[list.length - 1];
    const person = { staff_id, name: last.name, qualifications: last.qualifications };
    const slot = slotFor(rows, target, person, config);
    const after = runRules([...remaining, slot], config);

    // 1) no flag that was not there before; 2) the target problem is gone
    if (after.some((f) => !baseline.has(flagKey(f)))) continue;
    if (after.some((f) => f.ruleId === target.ruleId && f.date === target.date && f.shift === target.shift && f.position === target.position))
      continue;

    const position = homePosition(list);
    const qualified = person.qualifications.includes(target.position);
    const samePosition = position === target.position;
    const restHours = restAround(
      remaining.filter((r) => r.staff_id === staff_id),
      slot,
    );
    found.push({
      staff_id,
      name: person.name,
      position,
      restHours,
      qualified,
      samePosition,
      reason: `${samePosition ? "Same position" : `Different position (usually ${position})`}, ${
        qualified ? "qualified" : "not qualified"
      }, ${restHours >= REST_LOOKUP_HOURS ? `${REST_LOOKUP_HOURS}h+` : `${restHours}h`} rest available, 0 rule breaks`,
    });
  }

  const tier = (c: SwapCandidate) => (c.samePosition && c.qualified ? 0 : c.qualified ? 1 : 2);
  found.sort((a, b) => tier(a) - tier(b) || b.restHours - a.restHours || a.staff_id.localeCompare(b.staff_id));
  return found.slice(0, limit);
}
