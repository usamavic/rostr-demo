import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { autoMap, missingColumns, parseRows, readTable } from "../../src/import/parse";

async function load(name: string) {
  const text = readFileSync(`tests/rosters/${name}`, "utf8");
  return readTable(new File([text], name));
}

describe("import parser", () => {
  it("parses 01_clean.csv with zero errors", async () => {
    const t = await load("01_clean.csv");
    const m = autoMap(t.headers);
    expect(missingColumns(m)).toEqual([]);
    const r = parseRows(t, m);
    expect(r.errors).toEqual([]);
    expect(r.rows.length).toBe(t.rows.length);
    expect(r.rows[0].qualifications).toEqual(["Check-in Counter", "Check-out"]);
  });
  it("reports a missing column", async () => {
    const t = await readTable(new File(["date,name\n2026-01-05,Ann"], "x.csv"));
    expect(missingColumns(autoMap(t.headers))).toContain("staff_id");
  });
  it("lists bad rows with reasons", async () => {
    const csv = "date,staff_id,name,position,qualifications,shift,start,end\n2026-13-45,S1,A,Gate Control,Gate Control,X,25:00,14:00";
    const t = await readTable(new File([csv], "x.csv"));
    const r = parseRows(t, autoMap(t.headers));
    expect(r.rows.length).toBe(0);
    expect(r.errors[0].line).toBe(2);
    expect(r.errors[0].reason).toMatch(/date.*shift.*start/);
  });
});
