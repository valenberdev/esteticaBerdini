import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import AppointmentDetailPage from "../../src/admin/AppointmentDetailPage";

vi.mock("../../src/admin/api", () => ({
  getAppointment: vi.fn(),
  listTreatments: vi.fn(),
  getSettings: vi.fn(),
  cancelAppointment: vi.fn(),
  updateAppointment: vi.fn(),
  isWithinBusinessHours: vi.fn(),
  createAppointment: vi.fn(),
}));

const appointment: api.AgendaItem = {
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

const renderAt = (state?: unknown) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: "/admin/turno/a1", state }]}>
      <Routes>
        <Route path="/admin/turno/:id" element={<AppointmentDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("AppointmentDetailPage", () => {
  beforeEach(() => {
    vi.mocked(api.getAppointment).mockResolvedValue(appointment);
    vi.mocked(api.listTreatments).mockResolvedValue([]);
    vi.mocked(api.getSettings).mockResolvedValue({
      comboDurationMin: 120,
      bufferMin: 15,
    } as never);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("muestra el turno", async () => {
    renderAt();
    expect(
      await screen.findByRole("heading", { name: "María Pérez" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Dermaplaning")).toBeInTheDocument();
    expect(screen.getByText("martes 8/12, 09:00 a 10:00")).toBeInTheDocument();
    expect(screen.getByText("Reservado por la clienta")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "← Agenda" })).toHaveAttribute(
      "href",
      "/admin?vista=semana&fecha=2026-12-08",
    );
  });

  it("cancela con confirmación y ofrece avisar por WhatsApp", async () => {
    vi.mocked(api.cancelAppointment).mockResolvedValue({
      ...appointment,
      status: "cancelled",
      cancelledBy: "admin",
    });
    renderAt();
    fireEvent.click(
      await screen.findByRole("button", { name: "Cancelar turno" }),
    );
    expect(api.cancelAppointment).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));

    expect(
      await screen.findByRole("dialog", { name: "Avisar la cancelación" }),
    ).toBeInTheDocument();
    expect(api.cancelAppointment).toHaveBeenCalledWith("a1");
    expect(screen.getByText("Turno cancelado")).toBeInTheDocument();
  });

  it("mover el turno ofrece avisar el cambio", async () => {
    vi.mocked(api.isWithinBusinessHours).mockResolvedValue(true);
    vi.mocked(api.updateAppointment).mockResolvedValue({
      ...appointment,
      startsAt: "2026-12-08T13:00:00.000Z",
      endsAt: "2026-12-08T14:00:00.000Z",
    });
    renderAt();
    fireEvent.click(
      await screen.findByRole("button", { name: "Mover o cambiar duración" }),
    );
    fireEvent.change(screen.getByLabelText("Hora"), {
      target: { value: "10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByRole("dialog", { name: "Avisar el cambio" }),
    ).toBeInTheDocument();
    expect(screen.getByText("martes 8/12, 10:00 a 11:00")).toBeInTheDocument();
  });

  it("al llegar desde un turno nuevo abre la confirmación por WhatsApp", async () => {
    renderAt({ whatsapp: "confirmacion" });
    expect(
      await screen.findByRole("dialog", { name: "Confirmar por WhatsApp" }),
    ).toBeInTheDocument();
  });

  it("avisa si el turno no existe", async () => {
    vi.mocked(api.getAppointment).mockResolvedValue(null);
    renderAt();
    expect(
      await screen.findByText("No encontramos este turno."),
    ).toBeInTheDocument();
  });
});
