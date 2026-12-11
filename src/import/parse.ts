import * as XLSX from "xlsx";

export const EXPECTED_COLUMNS = [
  "date",
  "staff_id",
  "name",
  "position",
  "qualifications",
  "shift",
  "start",
  "end",
] as const;
export type ColumnKey = (typeof EXPECTED_COLUMNS)[number];

export const POSITIONS = [
  "Check-in Counter",
  "Check-out",
  "Check Visa",
  "Baggage Services",
  "Gate Control",
  "Flight Control",
  "Load Control",
  "Transfer Desk",
] as const;

export type ShiftCode = "M" | "E" | "N";

export interface RosterRow {
  date: string; // YYYY-MM-DD
  staff_id: string;
  name: string;
  position: string;
  qualifications: string[];
  shift: ShiftCode;
  start: string; // HH:MM
  end: string; // HH:MM
}

export interface RawTable {
  headers: string[];
  rows: string[][]; // all cells as text
}

export interface RowError {
  line: number; // line number in the file (header = line 1)
  reason: string;
}

export interface ParseResult {
  rows: RosterRow[];
  errors: RowError[];
}

/** Mapping: expected column -> index of file column (or -1 = not mapped). */
export type Mapping = Record<ColumnKey, number>;

const pad = (n: number) => String(n).padStart(2, "0");

function cellToText(v: unknown, kind: "date" | "time" | "text"): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    // SheetJS returns UTC-based dates for cellDates
    if (kind === "time") return `${pad(v.getUTCHours())}:${pad(v.getUTCMinutes())}`;
    return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())}`;
  }
  if (typeof v === "number" && kind === "time" && v >= 0 && v < 1) {
    const mins = Math.round(v * 1440);
    return `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;
  }
  return String(v).trim();
}

/** Read a file fully in the browser. No network calls. */
export async function readTable(file: File): Promise<RawTable> {
  const isCsv = /\.csv$/i.test(file.name);
  const wb = isCsv
    ? XLSX.read(await file.text(), { type: "string", raw: true }) // keep text exactly as written
    : XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: true });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) throw new Error("The file has no sheets.");
  const data = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[sheetName], {
    header: 1,
    raw: true,
    blankrows: false,
    defval: "",
  });
  if (data.length === 0) throw new Error("The file is empty.");
  const headers = (data[0] as unknown[]).map((h) => String(h ?? "").trim());
  const width = headers.length;
  const rows = data.slice(1).map((r) => {
    const out: string[] = [];
    for (let i = 0; i < width; i++) {
      // keep type hint by header guess later; store as text with date/time-aware conversion
      const v = (r as unknown[])[i];
      out.push(v instanceof Date ? (v.getUTCFullYear() < 1950 ? cellToText(v, "time") : cellToText(v, "date")) : cellToText(v, "time"));
    }
    return out;
  });
  return { headers, rows };
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Auto-match file headers to expected columns (exact, ignoring case/spaces/_). */
export function autoMap(headers: string[]): Mapping {
  const m = {} as Mapping;
  for (const key of EXPECTED_COLUMNS) {
    m[key] = headers.findIndex((h) => norm(h) === norm(key));
  }
  return m;
}

export function missingColumns(m: Mapping): ColumnKey[] {
  return EXPECTED_COLUMNS.filter((k) => m[k] < 0);
}

const TIME_RE = /^([01]?\d|2[0-3]):([0-5]\d)$/;

function validDate(s: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
}

export function parseRows(table: RawTable, mapping: Mapping): ParseResult {
  const rows: RosterRow[] = [];
  const errors: RowError[] = [];
  table.rows.forEach((r, i) => {
    const line = i + 2;
    const get = (k: ColumnKey) => (r[mapping[k]] ?? "").trim();
    const problems: string[] = [];

    const date = get("date");
    if (!date) problems.push("date is empty");
    else if (!validDate(date)) problems.push(`date "${date}" is not a valid YYYY-MM-DD date`);

    const staff_id = get("staff_id");
    if (!staff_id) problems.push("staff_id is empty");
    const name = get("name");
    if (!name) problems.push("name is empty");

    const position = get("position");
    if (!position) problems.push("position is empty");
    else if (!(POSITIONS as readonly string[]).includes(position))
      problems.push(`position "${position}" is not one of the 8 known positions`);

    const qualifications = get("qualifications")
      .split(";")
      .map((q) => q.trim())
      .filter(Boolean);
    const badQ = qualifications.filter((q) => !(POSITIONS as readonly string[]).includes(q));
    if (badQ.length) problems.push(`unknown qualification: ${badQ.map((q) => `"${q}"`).join(", ")}`);

    const shift = get("shift").toUpperCase();
    if (!shift) problems.push("shift is empty");
    else if (!["M", "E", "N"].includes(shift)) problems.push(`shift "${shift}" must be M, E or N`);

    const start = get("start");
    const end = get("end");
    if (!TIME_RE.test(start)) problems.push(start ? `start "${start}" is not a valid HH:MM time` : "start is empty");
    if (!TIME_RE.test(end)) problems.push(end ? `end "${end}" is not a valid HH:MM time` : "end is empty");

    if (problems.length) {
      errors.push({ line, reason: problems.join("; ") });
      return;
    }
    const t = (s: string) => s.padStart(5, "0");
    rows.push({ date, staff_id, name, position, qualifications, shift: shift as ShiftCode, start: t(start), end: t(end) });
  });
  return { rows, errors };
}


/** Convert roster rows back to a sheet-ready table (same 8 columns as import). */
export function rowsToSheetData(rows: RosterRow[]): Record<string, string>[] {
  return rows.map((r) => ({
    date: r.date,
    staff_id: r.staff_id,
    name: r.name,
    position: r.position,
    qualifications: r.qualifications.join(";"),
    shift: r.shift,
    start: r.start,
    end: r.end,
  }));
}

/** Build an .xlsx workbook (in the browser) from roster rows. */
export function buildWorkbook(rows: RosterRow[]): XLSX.WorkBook {
  const ws = XLSX.utils.json_to_sheet(rowsToSheetData(rows), { header: [...EXPECTED_COLUMNS] });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Roster");
  return wb;
}

/** Parse CSV text (used by demo mode). No network. */
export function parseCsvText(text: string): ParseResult {
  const wb = XLSX.read(text, { type: "string", raw: true });
  const data = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, blankrows: false, defval: "" });
  const headers = (data[0] as unknown[]).map((h) => String(h ?? "").trim());
  const rows = data.slice(1).map((r) => headers.map((_, i) => String((r as unknown[])[i] ?? "").trim()));
  return parseRows({ headers, rows }, autoMap(headers));
}
