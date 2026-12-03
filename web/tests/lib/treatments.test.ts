import { describe, expect, it } from "vitest";
import {
  bookingDuration,
  formatDuration,
  treatmentLabel,
  formatPrice,
} from "../../src/lib/treatments";

describe("treatments", () => {
  it.each([
    [45, "45 min"],
    [60, "1 h"],
    [90, "1 h 30"],
    [120, "2 h"],
  ])("formatea %i minutos como %s", (minutes, expected) => {
    expect(formatDuration(minutes)).toBe(expected);
  });

  it("arma la etiqueta con laminado", () => {
    expect(treatmentLabel("Dermaplaning", true)).toBe(
      "Dermaplaning + Laminado de cejas",
    );
    expect(treatmentLabel("Dermaplaning", false)).toBe("Dermaplaning");
  });

  it("usa la duración del combo cuando suma laminado", () => {
    expect(bookingDuration(90, true, 120)).toBe(120);
    expect(bookingDuration(90, false, 120)).toBe(90);
  });
});

describe("formatPrice", () => {
  it("formatea en pesos sin decimales", () => {
    expect(formatPrice(15000)).toMatch(/\$\s?15\.000/);
  });
});
