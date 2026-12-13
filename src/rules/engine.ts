import defaultConfig from "../../rules.config.json";
import type { RosterRow } from "../import/parse";

export type RulesConfig = typeof defaultConfig;

/** A roster row. `line` (optional) = line number in the source file; used for ordering/tracing only. */
export type RuleRow = RosterRow & { line?: number };

export type FlagMath =
  | { kind: "R01"; prevEnd: string; nextStart: string; restHours: number; minRestHours: number }
  | { kind: "R02"; start: string; end: string; dutyHours: number; maxDutyHours: number }
  | { kind: "R03"; position: string; qualifications: string[] }
  | {
      kind: "R04";
      start: string;
      end: string;
      otherDate: string;
      otherShift: string;
      otherStart: string;
      otherEnd: string;
      otherPosition: string;
    }
  | { kind: "R05"; assignedCount: number; minRequired: number }
  | { kind: "R06"; week: string; shiftCount: number; shiftHours: number[]; totalHours: number; maxWeeklyHours: number }
  | { kind: "R07"; consecutiveNights: number; dates: string[]; maxConsecutiveNights: number };

export interface Flag {
  ruleId: string;
  staff_id: string | null; // null = nobody assigned (R05)
  name: string | null;
  date: string;
  shift: string;
  position: string;
  reason: string;
  math?: FlagMath;
}

export type RuleFn = (rows: RuleRow[], config?: RulesConfig) => Flag[];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

// ---------- helpers (no rule numbers here) ----------

function dateMs(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}
function timeMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}
function fmt(ms: number): string {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}
export function interval(r: RuleRow): { start: number; end: number } {
  const start = dateMs(r.date) + timeMin(r.start) * 60_000;
  let end = dateMs(r.date) + timeMin(r.end) * 60_000;
  if (end <= start) end += DAY; // crosses midnight (night shift)
  return { start, end };
}
const hoursOf = (r: RuleRow) => {
  const i = interval(r);
  return (i.end - i.start) / HOUR;
};
const num = (n: number) => String(Math.round(n * 100) / 100);

function flag(ruleId: string, r: RuleRow, reason: string, math?: FlagMath): Flag {
  return { ruleId, staff_id: r.staff_id, name: r.name, date: r.date, shift: r.shift, position: r.position, reason, math };
}

function byStaff(rows: RuleRow[]): Map<string, RuleRow[]> {
  const map = new Map<string, RuleRow[]>();
  for (const r of rows) {
    const list = map.get(r.staff_id) ?? [];
    list.push(r);
    map.set(r.staff_id, list);
  }
  for (const list of map.values()) list.sort((a, b) => interval(a).start - interval(b).start);
  return map;
}

// ---------- rules ----------

/** R01 — minimum rest between shifts. */
export const R01: RuleFn = (rows, config = defaultConfig) => {
  const min = config.rules.R01.settings.MIN_REST_HOURS;
  const flags: Flag[] = [];
  for (const list of byStaff(rows).values()) {
    for (let i = 1; i < list.length; i++) {
      const prev = interval(list[i - 1]);
      const next = interval(list[i]);
      if (next.start < prev.end) continue; // overlap: that is R04, not R01
      const rest = (next.start - prev.end) / HOUR;
      if (rest < min) {
        const restRounded = Math.round(rest * 100) / 100;
        const prevEnd = fmt(prev.end);
        const nextStart = fmt(next.start);
        flags.push(
          flag(
            "R01",
            list[i],
            `${list[i].staff_id}: previous shift ends ${prevEnd}, next starts ${nextStart}. Rest = ${num(rest)}h (${num(rest)}h < ${min}h minimum)`,
            { kind: "R01", prevEnd, nextStart, restHours: restRounded, minRestHours: min },
          ),
        );
      }
    }
  }
  return flags;
};

/** R02 — maximum duty per shift. */
export const R02: RuleFn = (rows, config = defaultConfig) => {
  const max = config.rules.R02.settings.MAX_DUTY_HOURS;
  return rows
    .filter((r) => hoursOf(r) > max)
    .map((r) => {
      const duty = Math.round(hoursOf(r) * 100) / 100;
      return flag(
        "R02",
        r,
        `${r.staff_id}: ${r.start}-${r.end} = ${num(hoursOf(r))}h duty (${num(hoursOf(r))}h > ${max}h maximum)`,
        { kind: "R02", start: r.start, end: r.end, dutyHours: duty, maxDutyHours: max },
      );
    });
};

/** R03 — qualified for restricted positions. */
export const R03: RuleFn = (rows, config = defaultConfig) => {
  const restricted: string[] = config.rules.R03.settings.RESTRICTED_POSITIONS;
  return rows
    .filter((r) => restricted.includes(r.position) && !r.qualifications.includes(r.position))
    .map((r) =>
      flag(
        "R03",
        r,
        `${r.staff_id} is at restricted position "${r.position}" but qualifications are [${r.qualifications.join(", ")}] (missing "${r.position}")`,
        { kind: "R03", position: r.position, qualifications: [...r.qualifications] },
      ),
    );
};

/** R04 — no double booking (overlapping shifts for the same person). */
export const R04: RuleFn = (rows, config = defaultConfig) => {
  if (config.rules.R04.settings.ALLOW_DOUBLE_BOOKING) return [];
  const flags: Flag[] = [];
  for (const list of byStaff(rows).values()) {
    const flagged = new Set<RuleRow>();
    for (let i = 1; i < list.length; i++) {
      for (let j = 0; j < i; j++) {
        const a = interval(list[j]);
        const b = interval(list[i]);
        if (b.start < a.end && a.start < b.end && !flagged.has(list[i])) {
          flagged.add(list[i]);
          const o = list[j];
          const r = list[i];
          flags.push(
            flag(
              "R04",
              r,
              `${r.staff_id}: ${r.date} ${r.shift} ${r.start}-${r.end} at ${r.position} overlaps ${o.date} ${o.shift} ${o.start}-${o.end} at ${o.position} (2 overlapping shifts)`,
              {
                kind: "R04",
                start: r.start,
                end: r.end,
                otherDate: o.date,
                otherShift: o.shift,
                otherStart: o.start,
                otherEnd: o.end,
                otherPosition: o.position,
              },
            ),
          );
        }
      }
    }
  }
  return flags;
};

/** R05 — every position covered in every shift, on every date in the roster. */
export const R05: RuleFn = (rows, config = defaultConfig) => {
  const min = config.rules.R05.settings.MIN_STAFF_PER_POSITION_PER_SHIFT;
  const dates = [...new Set(rows.map((r) => r.date))].sort();
  const counts = new Map<string, number>();
  for (const r of rows) {
    const k = `${r.date}|${r.shift}|${r.position}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const flags: Flag[] = [];
  for (const date of dates) {
    for (const shift of Object.keys(config.shifts)) {
      for (const position of config.positions) {
        const n = counts.get(`${date}|${shift}|${position}`) ?? 0;
        if (n < min) {
          flags.push({
            ruleId: "R05",
            staff_id: null,
            name: null,
            date,
            shift,
            position,
            reason: `${date} shift ${shift}: "${position}" has ${n} staff assigned (${n} < ${min})`,
            math: { kind: "R05", assignedCount: n, minRequired: min },
          });
        }
      }
    }
  }
  return flags;
};

/** Monday of the week containing the date (ISO calendar week). */
function weekStart(date: string): string {
  const ms = dateMs(date);
  const dow = (new Date(ms).getUTCDay() + 6) % 7; // Mon=0
  return fmt(ms - dow * DAY).slice(0, 10);
}

/** R06 — maximum weekly hours. Flagged once per staff/week, at the shift that crosses the limit. */
export const R06: RuleFn = (rows, config = defaultConfig) => {
  const max = config.rules.R06.settings.MAX_WEEKLY_HOURS;
  const flags: Flag[] = [];
  for (const list of byStaff(rows).values()) {
    const weeks = new Map<string, RuleRow[]>();
    for (const r of list) {
      const w = weekStart(r.date);
      weeks.set(w, [...(weeks.get(w) ?? []), r]);
    }
    for (const [week, shifts] of weeks) {
      const total = shifts.reduce((s, r) => s + hoursOf(r), 0);
      if (total <= max) continue;
      let running = 0;
      for (const r of shifts) {
        running += hoursOf(r);
        if (running > max) {
          flags.push(
            flag(
              "R06",
              r,
              `${r.staff_id}: week of ${week} has ${shifts.length} shifts = ${shifts.map((s) => num(hoursOf(s))).join(" + ")} = ${num(total)}h (${num(total)}h > ${max}h maximum); flagged at the shift that crosses the limit`,
              {
                kind: "R06",
                week,
                shiftCount: shifts.length,
                shiftHours: shifts.map((s) => Math.round(hoursOf(s) * 100) / 100),
                totalHours: Math.round(total * 100) / 100,
                maxWeeklyHours: max,
              },
            ),
          );
          break;
        }
      }
    }
  }
  return flags;
};

/** R07 — maximum consecutive night shifts. Flagged at the first night over the limit in each streak. */
export const R07: RuleFn = (rows, config = defaultConfig) => {
  const max = config.rules.R07.settings.MAX_CONSECUTIVE_NIGHTS;
  const flags: Flag[] = [];
  for (const list of byStaff(rows).values()) {
    const nights = list.filter((r) => r.shift === "N");
    let streak: RuleRow[] = [];
    let flaggedThisStreak = false;
    for (const r of nights) {
      const last = streak[streak.length - 1];
      if (last && dateMs(r.date) - dateMs(last.date) === DAY) {
        streak.push(r);
      } else if (last && r.date === last.date) {
        continue; // same-night duplicate: R04's job
      } else {
        streak = [r];
        flaggedThisStreak = false;
      }
      if (streak.length > max && !flaggedThisStreak) {
        flaggedThisStreak = true;
        flags.push(
          flag(
            "R07",
            r,
            `${r.staff_id}: ${streak.length} consecutive nights (${streak.map((s) => s.date).join(", ")}) (${streak.length} > ${max} maximum); flagged at night #${streak.length}`,
            {
              kind: "R07",
              consecutiveNights: streak.length,
              dates: streak.map((s) => s.date),
              maxConsecutiveNights: max,
            },
          ),
        );
      }
    }
  }
  return flags;
};

export const ALL_RULES: Record<string, RuleFn> = { R01, R02, R03, R04, R05, R06, R07 };

/** Run every rule and return all flags, sorted by date, shift, rule. */
export function runRules(rows: RuleRow[], config: RulesConfig = defaultConfig): Flag[] {
  const flags = Object.values(ALL_RULES).flatMap((fn) => fn(rows, config));
  return flags.sort((a, b) => a.date.localeCompare(b.date) || a.ruleId.localeCompare(b.ruleId));
}
