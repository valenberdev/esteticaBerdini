import { describe, expect, it } from "vitest";
import { formatMonth, shiftMonth } from "../../src/lib/calendar";

describe("calendar", () => {
  it("formatea el mes", () => {
    expect(formatMonth("2026-12")).toBe("diciembre de 2026");
  });

  it("mueve meses cruzando el año", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2027-01", -1)).toBe("2026-12");
  });
});
