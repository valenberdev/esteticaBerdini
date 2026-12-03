import { describe, expect, it } from "vitest";
import { bookingErrorMessage } from "../../src/lib/errors";

describe("bookingErrorMessage", () => {
  it("traduce el horario ocupado", () => {
    expect(
      bookingErrorMessage({ code: "P0001", message: "SLOT_UNAVAILABLE" }),
    ).toBe("Ese horario se acaba de ocupar. Elegí otro, por favor.");
  });

  it("trata la violación de superposición igual que el horario ocupado", () => {
    expect(
      bookingErrorMessage({
        code: "23P01",
        message: "conflicting key value violates exclusion constraint",
      }),
    ).toBe("Ese horario se acaba de ocupar. Elegí otro, por favor.");
  });

  it("traduce el límite por teléfono", () => {
    expect(bookingErrorMessage({ code: "P0001", message: "PHONE_LIMIT" })).toBe(
      "Ya tenés el máximo de turnos reservados con este teléfono.",
    );
  });

  it("traduce la cancelación fuera de plazo", () => {
    expect(
      bookingErrorMessage({ code: "P0001", message: "CANCEL_TOO_LATE" }),
    ).toBe(
      "Ya no se puede cancelar desde acá: escribile a Andrea por WhatsApp.",
    );
  });

  it("usa un mensaje genérico para errores desconocidos", () => {
    expect(bookingErrorMessage({ message: "fetch failed" })).toBe(
      "Algo salió mal. Probá de nuevo en un rato.",
    );
  });
});
