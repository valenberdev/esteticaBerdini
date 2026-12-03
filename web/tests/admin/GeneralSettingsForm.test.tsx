import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import GeneralSettingsForm from "../../src/admin/GeneralSettingsForm";
import type { Settings } from "../../src/types";

vi.mock("../../src/admin/api", () => ({ updateSettings: vi.fn() }));

const settings: Settings = {
  comboDurationMin: 120,
  bufferMin: 15,
  slotStepMin: 15,
  maxActivePerPhone: 2,
  cancelLimitHours: 24,
  minDaysAhead: 1,
  bookingHorizonDays: 60,
  reminderHoursBefore: 2,
  showPrices: false,
};

describe("GeneralSettingsForm", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("guarda solo los campos que cambiaron", async () => {
    vi.mocked(api.updateSettings).mockResolvedValue();
    const onSaved = vi.fn();
    render(<GeneralSettingsForm settings={settings} onSaved={onSaved} />);
    fireEvent.change(screen.getByLabelText("Minutos entre turnos"), {
      target: { value: "10" },
    });
    fireEvent.click(screen.getByLabelText("Mostrar precios a las clientas"));
    fireEvent.click(
      screen.getByRole("button", { name: "Guardar configuración" }),
    );

    expect(await screen.findByText("Guardado.")).toBeInTheDocument();
    expect(api.updateSettings).toHaveBeenCalledWith({
      bufferMin: 10,
      showPrices: true,
    });
    expect(onSaved).toHaveBeenCalledWith({
      ...settings,
      bufferMin: 10,
      showPrices: true,
    });
  });

  it("rechaza valores vacíos o inválidos", () => {
    render(<GeneralSettingsForm settings={settings} onSaved={() => {}} />);
    fireEvent.change(
      screen.getByLabelText(
        "Duración de un tratamiento con laminado (minutos)",
      ),
      { target: { value: "" } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Guardar configuración" }),
    );
    expect(
      screen.getByText("Ingresá números enteros válidos."),
    ).toBeInTheDocument();
    expect(api.updateSettings).not.toHaveBeenCalled();
  });

  it("el máximo de días no puede ser menor al mínimo", () => {
    render(<GeneralSettingsForm settings={settings} onSaved={() => {}} />);
    fireEvent.change(
      screen.getByLabelText("Reservas desde (días de anticipación)"),
      { target: { value: "5" } },
    );
    fireEvent.change(
      screen.getByLabelText("Reservas hasta (días hacia adelante)"),
      { target: { value: "3" } },
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Guardar configuración" }),
    );
    expect(
      screen.getByText(
        "El máximo de días tiene que ser mayor o igual al mínimo.",
      ),
    ).toBeInTheDocument();
    expect(api.updateSettings).not.toHaveBeenCalled();
  });

  it("avisa si no hay cambios", () => {
    render(<GeneralSettingsForm settings={settings} onSaved={() => {}} />);
    fireEvent.click(
      screen.getByRole("button", { name: "Guardar configuración" }),
    );
    expect(
      screen.getByText("No hay cambios para guardar."),
    ).toBeInTheDocument();
  });
});
