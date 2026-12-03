import { describe, expect, it } from "vitest";
import { buildMessage, whatsAppUrl } from "../../src/lib/whatsapp";

const data = {
  firstName: "María",
  treatmentLabel: "Dermaplaning",
  startsAt: "2026-12-08T12:00:00Z",
  manageUrl: "https://esteticaberdini.pages.dev/turno/abc",
};

describe("buildMessage", () => {
  it("confirmación con nombre, tratamiento, fecha y link", () => {
    const text = buildMessage("confirmacion", data);
    expect(text).toContain("María");
    expect(text).toContain("Dermaplaning");
    expect(text).toContain("martes 8/12, 09:00");
    expect(text).toContain(data.manageUrl);
  });

  it("reprogramación con la fecha nueva y el link", () => {
    const text = buildMessage("reprogramacion", data);
    expect(text).toContain("martes 8/12, 09:00");
    expect(text).toContain(data.manageUrl);
  });

  it("cancelación sin link", () => {
    expect(buildMessage("cancelacion", data)).not.toContain(data.manageUrl);
  });

  it("recordatorio con la fecha y sin link", () => {
    const text = buildMessage("recordatorio", data);
    expect(text).toContain("martes 8/12, 09:00");
    expect(text).not.toContain(data.manageUrl);
  });
});

describe("whatsAppUrl", () => {
  it("arma el link de wa.me con el texto codificado", () => {
    expect(whatsAppUrl("+5492914123456", "Hola María")).toBe(
      "https://wa.me/5492914123456?text=Hola%20Mar%C3%ADa",
    );
  });
});
