/**
 * Rostr fake-data generator — "Demo Handling" (100% invented data).
 *
 * Usage:
 *   npx tsx scripts/fake-data.ts                  -> clean roster CSV to stdout
 *   npx tsx scripts/fake-data.ts --break=R03      -> roster with exactly ONE R03 break to stdout
 *   npx tsx scripts/fake-data.ts --out=file.csv   -> write to a file instead of stdout
 *   npx tsx scripts/fake-data.ts --all            -> write tests/rosters/*.csv + expected.json
 *
 * Deterministic: fixed seed, no Date.now(), no Math.random().
 * All numbers (rest hours, duty hours, shift times, positions...) are read from rules.config.json.
 */
import fs from "node:fs";
import path from "node:path";

// ---------------------------------------------------------------- config
const ROOT = path.resolve(__dirname, "..");
const config = JSON.parse(fs.readFileSync(path.join(ROOT, "rules.config.json"), "utf8"));
const MIN_REST_HOURS: number = config.rules.R01.settings.MIN_REST_HOURS;
const MAX_DUTY_HOURS: number = config.rules.R02.settings.MAX_DUTY_HOURS;
const RESTRICTED: string[] = config.rules.R03.settings.RESTRICTED_POSITIONS;
const ALLOW_DOUBLE: boolean = config.rules.R04.settings.ALLOW_DOUBLE_BOOKING;
const MIN_STAFF: number = config.rules.R05.settings.MIN_STAFF_PER_POSITION_PER_SHIFT;
const MAX_WEEKLY_HOURS: number = config.rules.R06.settings.MAX_WEEKLY_HOURS;
const MAX_NIGHTS: number = config.rules.R07.settings.MAX_CONSECUTIVE_NIGHTS;
const SHIFT_CODES: string[] = ["M", "E", "N"];
const SHIFTS: Record<string, { start: string; end: string }> = config.shifts;
const POSITIONS: string[] = config.positions;

// ---------------------------------------------------------------- fixed settings (data-generation only, not rules)
const SEED = 20260105;
const START_DATE = "2026-01-05"; // a Monday, so the 14 days are exactly 2 Mon–Sun weeks
const DAYS = 14;
const HOUR = 3600_000;
const DAY_MS = 24 * HOUR;
const HEADER = ["date", "staff_id", "name", "position", "qualifications", "shift", "start", "end"];

// ---------------------------------------------------------------- types
interface Row {
  date: string;
  staff_id: string;
  name: string;
  position: string;
  qualifications: string; // ";" separated
  shift: string;
  start: string; // HH:MM
  end: string; // HH:MM (if <= start, it is the next day)
}
interface Flag {
  ruleId: string;
  row: Row | null; // null = nothing to point at (R05: no one is assigned)
  related: Row[];
  date: string;
  shift: string;
  position?: string;
  reason: string;
}

// ---------------------------------------------------------------- seeded random (mulberry32)
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------------------------------------------------------------- time helpers
const dateMs = (d: string) => Date.parse(`${d}T00:00:00Z`);
const addDays = (d: string, n: number) => new Date(dateMs(d) + n * DAY_MS).toISOString().slice(0, 10);
const startMs = (r: Row) => Date.parse(`${r.date}T${r.start}:00Z`);
const endMs = (r: Row) => {
  const e = Date.parse(`${r.date}T${r.end}:00Z`);
  return e <= startMs(r) ? e + DAY_MS : e;
};
const dutyHours = (r: Row) => (endMs(r) - startMs(r)) / HOUR;
const mondayOf = (d: string) => {
  const dow = new Date(dateMs(d)).getUTCDay(); // 0 = Sun
  return addDays(d, -((dow + 6) % 7));
};
const label = (r: Row) => `${r.date} ${r.shift} ${r.start}-${r.end}`;
const fmtDT = (ms: number) => new Date(ms).toISOString().slice(0, 16).replace("T", " ");

// ---------------------------------------------------------------- invented staff
const FIRST = ["Omar", "Layla", "Karim", "Nadine", "Tarek", "Salma", "Youssef", "Hana", "Adel", "Mona", "Sami", "Rania",
  "Hassan", "Dina", "Walid", "Farah", "Ziad", "Nour", "Bassem", "Heba", "Ramy", "Yasmin", "Fadi", "Lina", "Amir",
  "Sara", "Khaled", "Maya", "Tamer", "Reem", "Nabil", "Jana", "Magdy", "Aya", "Sherif", "Malak"];
const LAST = ["Demo", "Sample", "Fiction", "Testa", "Mock", "Imagi", "Pretend", "Faux", "Dummy", "Placeholder", "Invent",
  "Example", "Notreal", "Sim", "Fable", "Mirage", "Phantom", "Pseudo", "Trial", "Draft", "Model", "Stand", "Proxy",
  "Replica", "Token", "Fakir", "Mythos", "Stub", "Pilotless", "Ghost", "Echo", "Shadow", "Dream", "Story", "Make", "Paper"];

// 4 groups of 9 staff. Each group covers 2 positions (all 9 are qualified for both).
const GROUPS: string[][] = [
  ["Check-in Counter", "Check-out"],
  ["Check Visa", "Baggage Services"],
  ["Gate Control", "Transfer Desk"],
  ["Flight Control", "Load Control"],
];
const GROUP_SIZE = 9;

interface Staff { id: string; name: string; group: number; quals: string[] }

function makeStaff(): Staff[] {
  const rng = mulberry32(SEED);
  const firsts = shuffle(FIRST, rng);
  const lasts = shuffle(LAST, rng);
  const staff: Staff[] = [];
  for (let i = 0; i < GROUPS.length * GROUP_SIZE; i++) {
    const g = Math.floor(i / GROUP_SIZE);
    const quals = [...GROUPS[g]];
    // some staff hold one extra NON-restricted qualification (never Load Control)
    if (rng() < 0.35) {
      const extra = POSITIONS.filter((p) => !GROUPS[g].includes(p) && !RESTRICTED.includes(p));
      quals.push(extra[Math.floor(rng() * extra.length)]);
    }
    staff.push({ id: `S${String(i + 1).padStart(2, "0")}`, name: `${firsts[i]} ${lasts[i]}`, group: g, quals });
  }
  return staff;
}

// ---------------------------------------------------------------- clean roster builder
function mkRow(s: Staff, date: string, position: string, shift: string): Row {
  return {
    date, staff_id: s.id, name: s.name, position, qualifications: s.quals.join(";"),
    shift, start: SHIFTS[shift].start, end: SHIFTS[shift].end,
  };
}

function buildGroup(members: Staff[], positions: string[], rng: () => number): Row[] | null {
  const rows: Row[] = [];
  const plan = new Map<string, (Row | undefined)[]>(); // staff id -> row per day
  members.forEach((m) => plan.set(m.id, new Array(DAYS).fill(undefined)));
  const order = ["N", "M", "E"]; // most restricted shift first

  for (let day = 0; day < DAYS; day++) {
    const date = addDays(START_DATE, day);
    const taken = new Set<string>();
    for (const sc of order) {
      for (const pos of positions) {
        const probe = mkRow(members[0], date, pos, sc);
        const scored: { s: Staff; score: number }[] = [];
        for (const m of members) {
          if (taken.has(m.id)) continue;
          const mine = plan.get(m.id)!;
          // R01: rest after yesterday's shift
          const prev = day > 0 ? mine[day - 1] : undefined;
          if (prev && (startMs(probe) - endMs(prev)) / HOUR < MIN_REST_HOURS) continue;
          // R06: weekly hours (calendar week Mon–Sun)
          const wk = mondayOf(date);
          let hours = 0;
          mine.forEach((r) => { if (r && mondayOf(r.date) === wk) hours += dutyHours(r); });
          if (hours + dutyHours(probe) > MAX_WEEKLY_HOURS) continue;
          // R07: consecutive nights
          if (sc === "N") {
            let streak = 0;
            for (let d = day - 1; d >= 0 && mine[d]?.shift === "N"; d--) streak++;
            if (streak >= MAX_NIGHTS) continue;
          }
          scored.push({ s: m, score: hours + rng() * 6 - (prev?.shift === sc ? 4 : 0) });
        }
        if (scored.length === 0) return null;
        scored.sort((a, b) => a.score - b.score);
        const pick = scored[0].s;
        const row = mkRow(pick, date, pos, sc);
        taken.add(pick.id);
        plan.get(pick.id)![day] = row;
        rows.push(row);
      }
    }
  }
  return rows;
}

function sortRows(rows: Row[]): Row[] {
  return rows.slice().sort((a, b) =>
    a.date.localeCompare(b.date) ||
    SHIFT_CODES.indexOf(a.shift) - SHIFT_CODES.indexOf(b.shift) ||
    POSITIONS.indexOf(a.position) - POSITIONS.indexOf(b.position) ||
    a.staff_id.localeCompare(b.staff_id));
}

function buildClean(staff: Staff[]): Row[] {
  const all: Row[] = [];
  GROUPS.forEach((positions, g) => {
    const members = staff.filter((s) => s.group === g);
    let rows: Row[] | null = null;
    for (let attempt = 0; attempt < 20000 && !rows; attempt++) {
      rows = buildGroup(members, positions, mulberry32(SEED + 1000 * (g + 1) + attempt));
    }
    if (!rows) throw new Error(`Could not build a clean roster for group ${g}`);
    all.push(...rows);
  });
  return sortRows(all);
}

// ---------------------------------------------------------------- independent rule checker (used to PROVE each file)
function check(rows: Row[]): Flag[] {
  const flags: Flag[] = [];
  const byStaff = new Map<string, Row[]>();
  rows.forEach((r) => { if (!byStaff.has(r.staff_id)) byStaff.set(r.staff_id, []); byStaff.get(r.staff_id)!.push(r); });
  byStaff.forEach((list) => list.sort((a, b) => startMs(a) - startMs(b) || endMs(a) - endMs(b)));

  byStaff.forEach((list, id) => {
    // R01 + R04 (adjacent pairs)
    let maxEnd = -Infinity;
    let maxEndRow: Row | null = null;
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      if (i > 0) {
        const p = list[i - 1];
        const overlapping = startMs(r) < maxEnd;
        if (!overlapping) {
          const rest = (startMs(r) - endMs(p)) / HOUR;
          if (rest < MIN_REST_HOURS) {
            flags.push({ ruleId: "R01", row: r, related: [p], date: r.date, shift: r.shift, position: r.position,
              reason: `${id}: previous shift ends ${fmtDT(endMs(p))}, next starts ${fmtDT(startMs(r))}. Rest = ${rest} h (${rest} < ${MIN_REST_HOURS}) -> FAIL` });
          }
        }
      }
      if (!ALLOW_DOUBLE && startMs(r) < maxEnd && maxEndRow) {
        flags.push({ ruleId: "R04", row: r, related: [maxEndRow], date: r.date, shift: r.shift, position: r.position,
          reason: `${id}: ${label(r)} at ${r.position} overlaps ${label(maxEndRow)} at ${maxEndRow.position} -> 2 overlapping shifts` });
      }
      if (endMs(r) > maxEnd) { maxEnd = endMs(r); maxEndRow = r; }
    }
    // R06 weekly hours
    const weeks = new Map<string, Row[]>();
    list.forEach((r) => { const k = mondayOf(r.date); if (!weeks.has(k)) weeks.set(k, []); weeks.get(k)!.push(r); });
    weeks.forEach((wr, monday) => {
      let cum = 0;
      for (const r of wr) {
        cum += dutyHours(r);
        if (cum > MAX_WEEKLY_HOURS) {
          const total = wr.reduce((s, x) => s + dutyHours(x), 0);
          flags.push({ ruleId: "R06", row: r, related: wr.filter((x) => x !== r), date: r.date, shift: r.shift, position: r.position,
            reason: `${id}: week of ${monday} has ${wr.length} shifts = ${wr.map(dutyHours).join(" + ")} = ${total} h (${total} > ${MAX_WEEKLY_HOURS}); flagged at the shift that crosses the limit` });
          break;
        }
      }
    });
    // R07 consecutive nights
    const nights = list.filter((r) => r.shift === "N");
    let run: Row[] = [];
    const closeRun = () => {
      if (run.length > MAX_NIGHTS) {
        const r = run[MAX_NIGHTS];
        flags.push({ ruleId: "R07", row: r, related: run.filter((x) => x !== r), date: r.date, shift: r.shift, position: r.position,
          reason: `${id}: ${run.length} consecutive nights (${run.map((x) => x.date).join(", ")}) (${run.length} > ${MAX_NIGHTS}); flagged at night #${MAX_NIGHTS + 1}` });
      }
      run = [];
    };
    for (const r of nights) {
      if (run.length && dateMs(r.date) - dateMs(run[run.length - 1].date) === DAY_MS) run.push(r);
      else { closeRun(); run = [r]; }
    }
    closeRun();
  });

  rows.forEach((r) => {
    // R02
    if (dutyHours(r) > MAX_DUTY_HOURS) {
      flags.push({ ruleId: "R02", row: r, related: [], date: r.date, shift: r.shift, position: r.position,
        reason: `${r.staff_id}: ${r.start}-${r.end} = ${dutyHours(r)} h (${dutyHours(r)} > ${MAX_DUTY_HOURS})` });
    }
    // R03
    if (RESTRICTED.includes(r.position) && !r.qualifications.split(";").includes(r.position)) {
      flags.push({ ruleId: "R03", row: r, related: [], date: r.date, shift: r.shift, position: r.position,
        reason: `${r.staff_id} is at restricted position "${r.position}" but qualifications are [${r.qualifications.split(";").join(", ")}] (missing "${r.position}")` });
    }
  });

  // R05
  const dates = Array.from({ length: DAYS }, (_, i) => addDays(START_DATE, i));
  for (const d of dates) for (const sc of SHIFT_CODES) for (const p of POSITIONS) {
    const n = rows.filter((r) => r.date === d && r.shift === sc && r.position === p).length;
    if (n < MIN_STAFF) {
      flags.push({ ruleId: "R05", row: null, related: [], date: d, shift: sc, position: p,
        reason: `${d} shift ${sc}: "${p}" has ${n} staff assigned (${n} < ${MIN_STAFF})` });
    }
  }
  return flags;
}

// ---------------------------------------------------------------- break planting
type Mutation = (rows: Row[], staff: Staff[]) => Row[] | null;

function reassign(idx: number, s: Staff): Mutation {
  return (rows) => {
    const r = rows[idx];
    if (rows.some((x) => x.staff_id === s.id && x.date === r.date) || r.staff_id === s.id) return null;
    const copy = rows.slice();
    copy[idx] = { ...r, staff_id: s.id, name: s.name, qualifications: s.quals.join(";") };
    return copy;
  };
}
function swap(i: number, j: number): Mutation {
  return (rows) => {
    const a = rows[i], b = rows[j];
    if (a.date !== b.date || a.staff_id === b.staff_id) return null;
    const copy = rows.slice();
    copy[i] = { ...a, position: b.position, shift: b.shift, start: b.start, end: b.end };
    copy[j] = { ...b, position: a.position, shift: a.shift, start: a.start, end: a.end };
    return copy;
  };
}
const addRow = (s: Staff, date: string, position: string, shift: string): Mutation => (rows) => {
  if (rows.some((x) => x.staff_id === s.id && x.date === date && x.shift === shift && x.position === position)) return null;
  return [...rows, mkRow(s, date, position, shift)];
};
const removeRow = (idx: number): Mutation => (rows) => rows.filter((_, i) => i !== idx);
const extendRow = (idx: number): Mutation => (rows) => {
  const copy = rows.slice();
  const r = copy[idx];
  const endH = (Number(r.start.slice(0, 2)) + MAX_DUTY_HOURS + 1) % 24;
  copy[idx] = { ...r, end: `${String(endH).padStart(2, "0")}:${r.start.slice(3)}` };
  return copy;
};

function candidates(rule: string, rows: Row[], staff: Staff[]): Mutation[] {
  const out: Mutation[] = [];
  switch (rule) {
    case "R01": case "R03": case "R07":
      rows.forEach((_, i) => staff.forEach((s) => out.push(reassign(i, s))));
      for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) if (rows[i].date === rows[j].date) out.push(swap(i, j));
      break;
    case "R02": rows.forEach((_, i) => out.push(extendRow(i))); break;
    case "R04":
      rows.forEach((r) => {
        const s = staff.find((x) => x.id === r.staff_id)!;
        s.quals.forEach((p) => { if (p !== r.position) out.push(addRow(s, r.date, p, r.shift)); });
      });
      break;
    case "R05": rows.forEach((_, i) => out.push(removeRow(i))); break;
    case "R06":
      staff.forEach((s) => {
        for (let d = 0; d < DAYS; d++) SHIFT_CODES.forEach((sc) => out.push(addRow(s, addDays(START_DATE, d), GROUPS[s.group][0], sc)));
      });
      break;
  }
  return out;
}

function plantBreak(rule: string, clean: Row[], staff: Staff[]): Row[] {
  const rng = mulberry32(SEED + 777 + Number(rule.slice(1)));
  const cands = shuffle(candidates(rule, clean, staff), rng);
  for (const m of cands) {
    const res = m(clean, staff);
    if (!res) continue;
    const sorted = sortRows(res);
    const flags = check(sorted);
    if (flags.length === 1 && flags[0].ruleId === rule) return sorted;
  }
  throw new Error(`Could not plant exactly one ${rule} break`);
}

// ---------------------------------------------------------------- CSV
const csvCell = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
const toCsv = (rows: Row[]) =>
  [HEADER.join(","), ...rows.map((r) => HEADER.map((h) => csvCell((r as any)[h])).join(","))].join("\n") + "\n";

// ---------------------------------------------------------------- main
const FILES: Record<string, string> = {
  R01: "R01_short_rest.csv",
  R02: "R02_long_duty.csv",
  R03: "R03_unqualified.csv",
  R04: "R04_double_booking.csv",
  R05: "R05_uncovered_position.csv",
  R06: "R06_weekly_hours.csv",
  R07: "R07_consecutive_nights.csv",
};

function main() {
  const args = process.argv.slice(2);
  const arg = (k: string) => args.find((a) => a.startsWith(`--${k}=`))?.split("=")[1];
  const staff = makeStaff();
  const clean = buildClean(staff);
  if (check(clean).length !== 0) throw new Error("Clean roster is not clean");

  if (args.includes("--all")) {
    const dir = path.join(ROOT, "tests", "rosters");
    fs.mkdirSync(dir, { recursive: true });
    const expected: Record<string, unknown> = {};
    const write = (file: string, rows: Row[]) => {
      fs.writeFileSync(path.join(dir, file), toCsv(rows));
      expected[file] = check(rows).map((f) => {
        const lineOf = (r: Row) => rows.indexOf(r) + 2; // file line, header = line 1
        return {
          ruleId: f.ruleId,
          line: f.row ? lineOf(f.row) : null,
          date: f.date,
          staff_id: f.row ? f.row.staff_id : null,
          shift: f.shift,
          position: f.position ?? null,
          relatedLines: f.related.map(lineOf),
          reason: f.reason,
        };
      });
    };
    write("01_clean.csv", clean);
    for (const rule of Object.keys(FILES)) write(FILES[rule], plantBreak(rule, clean, staff));
    const json = {
      _note: "Generated by scripts/fake-data.ts (seed " + SEED + "). 'line' = line number in the CSV file (header is line 1). line=null means nothing is assigned (R05 uncovered slot). Do not edit by hand.",
      company: "Demo Handling",
      files: expected,
    };
    fs.writeFileSync(path.join(dir, "expected.json"), JSON.stringify(json, null, 2) + "\n");
    console.log(`Wrote ${Object.keys(expected).length} rosters + expected.json to ${dir}`);
    return;
  }

  const br = arg("break");
  let rows = clean;
  if (br) {
    if (!/^R0[1-7]$/.test(br)) throw new Error("--break must be R01..R07");
    rows = plantBreak(br, clean, staff);
  }
  const out = arg("out");
  if (out) fs.writeFileSync(out, toCsv(rows));
  else process.stdout.write(toCsv(rows));
}

main();
