import { describe, it, expect } from "vitest";
import config from "../../rules.config.json";

describe("rules.config.json", () => {
  it("has rules R01 to R07", () => {
    expect(Object.keys(config.rules)).toEqual(["R01", "R02", "R03", "R04", "R05", "R06", "R07"]);
  });

  it("matches the numbers in RULES.md", () => {
    const r = config.rules;
    expect(r.R01.settings.MIN_REST_HOURS).toBe(12);
    expect(r.R02.settings.MAX_DUTY_HOURS).toBe(12);
    expect(r.R03.settings.RESTRICTED_POSITIONS).toEqual(["Load Control"]);
    expect(r.R04.settings.ALLOW_DOUBLE_BOOKING).toBe(false);
    expect(r.R05.settings.MIN_STAFF_PER_POSITION_PER_SHIFT).toBe(1);
    expect(r.R06.settings.MAX_WEEKLY_HOURS).toBe(40);
    expect(r.R07.settings.MAX_CONSECUTIVE_NIGHTS).toBe(2);
  });

  it("has 8 positions and 3 shifts", () => {
    expect(config.positions).toHaveLength(8);
    expect(Object.keys(config.shifts)).toEqual(["M", "E", "N"]);
  });
});
