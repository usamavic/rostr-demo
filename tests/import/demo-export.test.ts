import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import config from "../../rules.config.json";
import { DEMO_CSV } from "../../src/demo/demoRoster";
import { buildWorkbook, parseCsvText } from "../../src/import/parse";
import { runRules } from "../../src/rules";

describe("demo roster", () => {
  const { rows, errors } = parseCsvText(DEMO_CSV);
  it("parses with no errors", () => {
    expect(errors).toEqual([]);
    expect(rows.length).toBeGreaterThan(300);
  });
  it("has exactly one short rest (R01) and one uncovered shift (R05)", () => {
    const ids = runRules(rows, config).map((f) => f.ruleId).sort();
    expect(ids).toEqual(["R01", "R05"]);
  });
  it("exports every row to xlsx", () => {
    const wb = buildWorkbook(rows);
    const back = XLSX.read(XLSX.write(wb, { type: "array", bookType: "xlsx" }), { type: "array" });
    const data = XLSX.utils.sheet_to_json(back.Sheets[back.SheetNames[0]]);
    expect(data.length).toBe(rows.length);
  });
});
