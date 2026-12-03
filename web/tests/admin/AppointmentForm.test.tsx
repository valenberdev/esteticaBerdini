import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import AppointmentForm from "../../src/admin/AppointmentForm";
import type { Settings, Treatment } from "../../src/types";

vi.mock("../../src/admin/api", () => ({
  isWithinBusinessHours: vi.fn(),
  createAppointment: vi.fn(),
  updateAppointment: vi.fn(),
}));

const treatments: Treatment[] = [
  {
    id: 2,
    slug: "laminado-cejas",
    name: "Laminado de cejas",
    description: "",
    durationMin: 60,
    priceArs: null,
  },
  {
    id: 4,
    slug: "dermaplaning",
    name: "Dermaplaning",
    description: "",
    durationMin: 60,
    priceArs: null,
  },
];

const settings = { comboDurationMin: 120, bufferMin: 15 } as Settings;

const saved = { id: "a1" } as api.AgendaItem;

const fillNew = () => {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "Ana" },
  });
  fireEvent.change(screen.getByLabelText("Apellido"), {
    target: { value: "Gómez" },
  });
  fireEvent.change(screen.getByLabelText("Tratamiento"), {
    target: { value: "4" },
  });
  fireEvent.change(screen.getByLabelText("Fecha"), {
    target: { value: "2026-12-08" },
  });
  fireEvent.change(screen.getByLabelText("Hora"), {
    target: { value: "09:00" },
  });
};

describe("AppointmentForm", () => {
  beforeEach(() => {
    vi.mocked(api.isWithinBusinessHours).mockResolvedValue(true);
    vi.mocked(api.createAppointment).mockResolvedValue(saved);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("propone la duración del tratamiento y la del combo", () => {
    render(
      <AppointmentForm
        treatments={treatments}
        settings={settings}
        onSaved={() => {}}
        onCancel={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("Tratamiento"), {
      target: { value: "4" },
    });
    expect(screen.getByLabelText("Duración (minutos)")).toHaveValue(60);
    fireEvent.click(screen.getByLabelText("Sumar laminado de cejas"));
    expect(screen.getByLabelText("Duración (minutos)")).toHaveValue(120);
  });

  it("crea un turno sin teléfono", async () => {
    const onSaved = vi.fn();
    render(
      <AppointmentForm
        treatments={treatments}
        settings={settings}
        onSaved={onSaved}
        onCancel={() => {}}
      />,
    );
    fillNew();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalledWith(saved));
    expect(api.createAppointment).toHaveBeenCalledWith({
      firstName: "Ana",
      lastName: "Gómez",
      phoneE164: null,
      treatmentId: 4,
      includesLaminado: false,
      startsAt: "2026-12-08T12:00:00.000Z",
      durationMin: 60,
      bufferMin: 15,
    });
  });

  it("avisa si está fuera del horario y deja guardar igual", async () => {
    vi.mocked(api.isWithinBusinessHours).mockResolvedValue(false);
    render(
      <AppointmentForm
        treatments={treatments}
        settings={settings}
        onSaved={() => {}}
        onCancel={() => {}}
      />,
    );
    fillNew();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText(
        "Este horario está fuera de tu horario de atención.",
      ),
    ).toBeInTheDocument();
    expect(api.createAppointment).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Guardar igual" }));
    await vi.waitFor(() => expect(api.createAppointment).toHaveBeenCalled());
  });

  it("al editar, muestra el error de superposición y mantiene los datos", async () => {
    vi.mocked(api.updateAppointment).mockRejectedValue({
      code: "23P01",
      message: "conflicting key value",
    });
    const appointment = {
      id: "a1",
      firstName: "María",
      lastName: "Pérez",
      startsAt: "2026-12-08T12:00:00Z",
      endsAt: "2026-12-08T13:00:00Z",
    } as api.AgendaItem;
    render(
      <AppointmentForm
        treatments={treatments}
        settings={settings}
        appointment={appointment}
        onSaved={() => {}}
        onCancel={() => {}}
      />,
    );

    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Hora"), {
      target: { value: "10:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText(
        "Ya hay un turno en ese horario (contando los 15 minutos entre turnos).",
      ),
    ).toBeInTheDocument();
    expect(api.updateAppointment).toHaveBeenCalledWith(
      "a1",
      "2026-12-08T13:00:00.000Z",
      60,
    );
    expect(screen.getByLabelText("Hora")).toHaveValue("10:00");
  });
});
