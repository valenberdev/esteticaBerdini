import { describe, expect, it } from "vitest";
import { normalizeArPhone } from "../../src/lib/phone";

describe("normalizeArPhone", () => {
  it.each([
    "2914123456",
    "291 15 4123456",
    "0291 15 4123456",
    "+54 9 291 412-3456",
    "5492914123456",
    "+5492914123456",
  ])("normaliza %s", (input) => {
    expect(normalizeArPhone(input)).toBe("+5492914123456");
  });

  it("normaliza un celular de Buenos Aires con 15", () => {
    expect(normalizeArPhone("11 15 2345 6789")).toBe("+5491123456789");
  });

  it.each(["", "123", "abc", "+1 202 555 0143"])("rechaza %s", (input) => {
    expect(normalizeArPhone(input)).toBeNull();
  });
});
