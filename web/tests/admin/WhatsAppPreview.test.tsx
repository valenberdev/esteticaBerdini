import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { AgendaItem } from "../../src/admin/api";
import WhatsAppPreview from "../../src/admin/WhatsAppPreview";
import { whatsAppUrl } from "../../src/lib/whatsapp";

const appointment: AgendaItem = {
  id: "a1",
  firstName: "María",
  lastName: "Pérez",
  phoneE164: "+5492914123456",
  treatmentId: 4,
  includesLaminado: false,
  startsAt: "2026-12-08T12:00:00Z",
  endsAt: "2026-12-08T13:00:00Z",
  bufferMin: 15,
  status: "confirmed",
  createdBy: "client",
  cancelledBy: null,
  manageToken: "tok123",
  reminderSentAt: null,
  treatmentName: "Dermaplaning",
};

describe("WhatsAppPreview", () => {
  it("arma el mensaje de reprogramación con el link del turno", () => {
    render(
      <WhatsAppPreview
        kind="reprogramacion"
        appointment={appointment}
        onClose={() => {}}
      />,
    );
    const text = (screen.getByLabelText("Mensaje") as HTMLTextAreaElement)
      .value;
    expect(text).toContain("martes 8/12, 09:00");
    expect(text).toContain(`${window.location.origin}/turno/tok123`);
    expect(
      screen.getByRole("link", { name: "Enviar por WhatsApp" }),
    ).toHaveAttribute("href", whatsAppUrl("+5492914123456", text));
  });

  it("usa el texto editado", () => {
    render(
      <WhatsAppPreview
        kind="recordatorio"
        appointment={appointment}
        onClose={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("Mensaje"), {
      target: { value: "Hola María, te espero mañana" },
    });
    expect(
      screen.getByRole("link", { name: "Enviar por WhatsApp" }),
    ).toHaveAttribute(
      "href",
      whatsAppUrl("+5492914123456", "Hola María, te espero mañana"),
    );
  });

  it("sin teléfono no ofrece enviar", () => {
    render(
      <WhatsAppPreview
        kind="cancelacion"
        appointment={{ ...appointment, phoneE164: null }}
        onClose={() => {}}
      />,
    );
    expect(
      screen.getByText("Este turno no tiene teléfono cargado."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Enviar por WhatsApp" }),
    ).not.toBeInTheDocument();
  });
});
