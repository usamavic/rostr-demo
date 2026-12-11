import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { autoMap, missingColumns, parseRows, readTable } from "../../src/import/parse";
import { runRules, type Flag } from "../../src/rules";

const DIR = "tests/rosters";
const expected = JSON.parse(readFileSync(`${DIR}/expected.json`, "utf8")) as {
  files: Record<string, { ruleId: string; date: string; staff_id: string | null; shift: string; position: string }[]>;
};

const key = (f: { ruleId: string; staff_id: string | null; date: string; shift: string; position: string }) =>
  [f.ruleId, f.date, f.shift, f.position, f.staff_id ?? "-"].join("|");

async function run(name: string): Promise<Flag[]> {
  const table = await readTable(new File([readFileSync(`${DIR}/${name}`, "utf8")], name));
  const mapping = autoMap(table.headers);
  expect(missingColumns(mapping)).toEqual([]);
  const parsed = parseRows(table, mapping);
  expect(parsed.errors).toEqual([]);
  const rows = parsed.rows.map((r, i) => ({ ...r, line: i + 2 }));
  return runRules(rows);
}

const csvFiles = readdirSync(DIR).filter((f) => f.endsWith(".csv"));

describe("rules engine vs expected.json", () => {
  it("covers every CSV file in tests/rosters (8 files)", () => {
    expect(csvFiles).toHaveLength(8);
    expect(Object.keys(expected.files).sort()).toEqual([...csvFiles].sort());
  });

  for (const file of csvFiles) {
    it(`${file} gives exactly the expected flags`, async () => {
      const flags = await run(file);
      expect(flags.map(key).sort()).toEqual(expected.files[file].map(key).sort());
      for (const f of flags) {
        expect(f.reason.length).toBeGreaterThan(10);
        expect(f.reason).toMatch(/\d/); // reason shows the real numbers
      }
    });
  }
});
