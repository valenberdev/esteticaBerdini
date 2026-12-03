import { describe, expect, it } from "vitest";
import { adminErrorMessage } from "../../src/admin/errors";

describe("adminErrorMessage", () => {
  it("explica la superposición", () => {
    expect(
      adminErrorMessage({ code: "23P01", message: "conflicting key value" }),
    ).toBe(
      "Ya hay un turno en ese horario (contando los 15 minutos entre turnos).",
    );
  });

  it("explica el combo inválido", () => {
    expect(adminErrorMessage({ code: "P0001", message: "INVALID_COMBO" })).toBe(
      "El laminado no se puede sumar a sí mismo.",
    );
  });

  it("explica un teléfono con formato inválido", () => {
    expect(
      adminErrorMessage({
        code: "23514",
        message: 'violates check constraint "appointments_phone_e164_check"',
      }),
    ).toBe("El teléfono no tiene un formato válido.");
  });

  it("usa un mensaje genérico para lo demás", () => {
    expect(adminErrorMessage({ message: "fetch failed" })).toBe(
      "No se pudo guardar. Probá de nuevo.",
    );
  });
});
