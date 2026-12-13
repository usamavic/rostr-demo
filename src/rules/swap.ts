import defaultConfig from "../../rules.config.json";
import { interval, runRules, type Flag, type RuleRow, type RulesConfig } from "./engine";

export interface SwapCandidate {
  staff_id: string;
  name: string;
  /** Home position = the position this person works most in the roster. */
  position: string;
  /** Hours of rest before/after the shift (the smaller of the two). Capped at REST_LOOKUP_HOURS. */
  restHours: number;
  /** Always true for suggested candidates: holds the target position in their qualifications. */
  qualified: boolean;
  /** Home position equals the target position. */
  samePosition: boolean;
  /** Always 0 for suggested candidates. */
  newFlagsCount: number;
  reason: string;
}

export type SwapBlockCode =
  | "QUALIFICATION"
  | "R01"
  | "R02"
  | "R03"
  | "R04"
  | "R05"
  | "R06"
  | "R07"
  | "UNRESOLVED";

export interface SwapBlockingReason {
  code: SwapBlockCode;
  /** Total staff blocked by this reason. */
  count: number;
  /** Qualified staff blocked by this reason (0 for QUALIFICATION). */
  qualifiedAffected: number;
  summary: string;
}

export interface SwapAnalysis {
  candidates: SwapCandidate[];
  blockingReasons: SwapBlockingReason[];
  totalEvaluated: number;
  qualifiedEvaluated: number;
}

export interface SwapLogEntry {
  id: string;
  appliedAt: string;
  date: string;
  shift: string;
  position: string;
  ruleResolved: string;
  replacedStaffId: string | null;
  replacedStaffName: string | null;
  replacementStaffId: string;
  replacementStaffName: string;
}

export interface SwapSessionState {
  /** history[0] = initial roster, history[last] = current roster */
  history: RuleRow[][];
  swapLog: SwapLogEntry[];
}

export const MAX_SUGGESTIONS = 3;
export const MAX_BLOCKING_REASONS = 3;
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

/** Put `staff` into the target slot (removing the old assignee). Returns a new array. */
export function applySwap(
  rows: RuleRow[],
  target: Flag,
  staff: { staff_id: string; name: string; qualifications: string[] },
  config: RulesConfig = defaultConfig,
): RuleRow[] {
  return [...withoutTarget(rows, target), slotFor(rows, target, staff, config)];
}

/** Create a clean in-memory swap session starting from the imported roster. */
export function createSwapSession(initialRows: RuleRow[]): SwapSessionState {
  return {
    history: [initialRows],
    swapLog: [],
  };
}

/** Apply a swap to the session, recording the snapshot and structured swap log entry. */
export function applySwapToSession(
  session: SwapSessionState,
  target: Flag,
  staff: { staff_id: string; name: string; qualifications: string[] },
  config: RulesConfig = defaultConfig,
  appliedAt: string = new Date().toISOString(),
): SwapSessionState {
  const current = session.history[session.history.length - 1] ?? [];
  const nextRows = applySwap(current, target, staff, config);
  const entry: SwapLogEntry = {
    id: `swap-${session.swapLog.length + 1}-${target.date}-${target.shift}-${staff.staff_id}`,
    appliedAt,
    date: target.date,
    shift: target.shift,
    position: target.position,
    ruleResolved: target.ruleId,
    replacedStaffId: target.staff_id,
    replacedStaffName: target.name,
    replacementStaffId: staff.staff_id,
    replacementStaffName: staff.name,
  };
  return {
    history: [...session.history, nextRows],
    swapLog: [...session.swapLog, entry],
  };
}

/** 1-click Undo: restores the exact previous roster state and removes the last swap log entry. */
export function undoLastSwap(session: SwapSessionState): SwapSessionState {
  if (session.history.length <= 1) return session;
  return {
    history: session.history.slice(0, -1),
    swapLog: session.swapLog.slice(0, -1),
  };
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

function blockingSummary(code: SwapBlockCode, count: number, qualifiedAffected: number, targetPosition: string, config: RulesConfig): string {
  const staffWord = (n: number) => `${n} qualified staff`;
  switch (code) {
    case "QUALIFICATION":
      return `${count} staff lack the "${targetPosition}" qualification`;
    case "R01":
      return `${staffWord(qualifiedAffected)} would have under ${config.rules.R01.settings.MIN_REST_HOURS}h minimum rest (R01)`;
    case "R02":
      return `${staffWord(qualifiedAffected)} would exceed ${config.rules.R02.settings.MAX_DUTY_HOURS}h max shift duty (R02)`;
    case "R03":
      return `${staffWord(qualifiedAffected)} are not qualified for restricted position "${targetPosition}" (R03)`;
    case "R04":
      return `${staffWord(qualifiedAffected)} are already assigned to an overlapping shift (R04)`;
    case "R05":
      return `${staffWord(qualifiedAffected)} would leave a position uncovered (R05)`;
    case "R06":
      return `${staffWord(qualifiedAffected)} would exceed ${config.rules.R06.settings.MAX_WEEKLY_HOURS}h weekly maximum (R06)`;
    case "R07":
      return `${staffWord(qualifiedAffected)} would exceed ${config.rules.R07.settings.MAX_CONSECUTIVE_NIGHTS} consecutive night shifts (R07)`;
    case "UNRESOLVED":
      return `${staffWord(qualifiedAffected)} would not clear the existing conflict`;
  }
}

/**
 * Evaluate every other staff member for a target flag using the full rules engine (R01-R07).
 * Never returns unqualified candidates or candidates that introduce any new rule break.
 * Returns up to `limit` (default 3) strictly ranked safe candidates plus top blocking reasons when none pass.
 */
export function analyzeSwaps(
  rows: RuleRow[],
  target: Flag,
  config: RulesConfig = defaultConfig,
  limit: number = MAX_SUGGESTIONS,
): SwapAnalysis {
  const baseline = new Set(runRules(rows, config).map(flagKey));
  const remaining = withoutTarget(rows, target);

  // one entry per person
  const people = new Map<string, RuleRow[]>();
  for (const r of rows) people.set(r.staff_id, [...(people.get(r.staff_id) ?? []), r]);

  const found: SwapCandidate[] = [];
  const blockCounts = new Map<SwapBlockCode, { count: number; qualifiedAffected: number }>();
  const addBlock = (code: SwapBlockCode, isQualified: boolean) => {
    const prev = blockCounts.get(code) ?? { count: 0, qualifiedAffected: 0 };
    blockCounts.set(code, {
      count: prev.count + 1,
      qualifiedAffected: prev.qualifiedAffected + (isQualified ? 1 : 0),
    });
  };

  let totalEvaluated = 0;
  let qualifiedEvaluated = 0;

  for (const [staff_id, list] of people) {
    if (staff_id === target.staff_id) continue;
    totalEvaluated += 1;

    const last = list[list.length - 1];
    const person = { staff_id, name: last.name, qualifications: last.qualifications };
    const qualified = person.qualifications.includes(target.position);

    // Strict gate 1: NEVER suggest anyone unqualified for the required position
    if (!qualified) {
      addBlock("QUALIFICATION", false);
      continue;
    }

    qualifiedEvaluated += 1;
    const slot = slotFor(rows, target, person, config);
    const after = runRules([...remaining, slot], config);

    // Strict gate 2: 0 new flags (R01-R07) AND target problem must be resolved
    const newFlags = after.filter((f) => !baseline.has(flagKey(f)));
    const stillBroken = after.some(
      (f) => f.ruleId === target.ruleId && f.date === target.date && f.shift === target.shift && f.position === target.position,
    );

    if (newFlags.length > 0 || stillBroken) {
      const codes = new Set<SwapBlockCode>(newFlags.map((f) => f.ruleId as SwapBlockCode));
      if (codes.size === 0 && stillBroken) codes.add("UNRESOLVED");
      for (const code of codes) addBlock(code, true);
      continue;
    }

    const position = homePosition(list);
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
      qualified: true,
      samePosition,
      newFlagsCount: 0,
      reason: `${samePosition ? "Same position" : `Cross-trained (usually ${position})`}, qualified, ${
        restHours >= REST_LOOKUP_HOURS ? `${REST_LOOKUP_HOURS}h+` : `${restHours}h`
      } rest available, 0 new problems (0 rule breaks)`,
    });
  }

  // Strict ranking: (1) same position & qualified first, (2) most rest hours available
  const tier = (c: SwapCandidate) => (c.samePosition && c.qualified ? 0 : 1);
  found.sort((a, b) => tier(a) - tier(b) || b.restHours - a.restHours || a.staff_id.localeCompare(b.staff_id));

  const candidates = found.slice(0, limit);

  let blockingReasons: SwapBlockingReason[] = [];
  if (candidates.length === 0) {
    const qualifiedBlocks: SwapBlockingReason[] = [];
    const unqualifiedBlocks: SwapBlockingReason[] = [];

    for (const [code, stats] of blockCounts.entries()) {
      const item: SwapBlockingReason = {
        code,
        count: stats.count,
        qualifiedAffected: stats.qualifiedAffected,
        summary: blockingSummary(code, stats.count, stats.qualifiedAffected, target.position, config),
      };
      if (code === "QUALIFICATION") {
        unqualifiedBlocks.push(item);
      } else {
        qualifiedBlocks.push(item);
      }
    }

    qualifiedBlocks.sort(
      (a, b) => b.qualifiedAffected - a.qualifiedAffected || b.count - a.count || a.code.localeCompare(b.code),
    );

    if (qualifiedEvaluated === 0) {
      blockingReasons = [...unqualifiedBlocks, ...qualifiedBlocks].slice(0, MAX_BLOCKING_REASONS);
    } else if (qualifiedBlocks.length >= 2) {
      blockingReasons = qualifiedBlocks.slice(0, MAX_BLOCKING_REASONS);
    } else {
      blockingReasons = [...qualifiedBlocks, ...unqualifiedBlocks].slice(0, MAX_BLOCKING_REASONS);
    }
  }

  return {
    candidates,
    blockingReasons,
    totalEvaluated,
    qualifiedEvaluated,
  };
}

/**
 * Find up to 3 qualified staff who can take the target shift with ZERO new rule breaks.
 * `target` is a flag from runRules (a conflicting shift, or an R05 uncovered slot).
 * Every candidate is checked by running the full engine (R01-R07) on the changed roster.
 */
export function suggestSwaps(
  rows: RuleRow[],
  target: Flag,
  config: RulesConfig = defaultConfig,
  limit: number = MAX_SUGGESTIONS,
): SwapCandidate[] {
  return analyzeSwaps(rows, target, config, limit).candidates;
}
