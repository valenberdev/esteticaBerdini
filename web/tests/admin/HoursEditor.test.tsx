import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import HoursEditor from "../../src/admin/HoursEditor";

vi.mock("../../src/admin/api", () => ({ replaceWeeklyHours: vi.fn() }));

const hours = [{ weekday: 1, startTime: "09:00:00", endTime: "12:30:00" }];

const day = (name: string) => within(screen.getByRole("group", { name }));

describe("HoursEditor", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("muestra las franjas de cada día", () => {
    render(<HoursEditor hours={hours} onSaved={() => {}} />);
    expect(day("Lunes").getByLabelText("Desde")).toHaveValue("09:00");
    expect(day("Lunes").getByLabelText("Hasta")).toHaveValue("12:30");
    expect(day("Viernes").getByText("Cerrado")).toBeInTheDocument();
  });

  it("agrega una franja y guarda todo el horario", async () => {
    vi.mocked(api.replaceWeeklyHours).mockResolvedValue();
    const onSaved = vi.fn();
    render(<HoursEditor hours={hours} onSaved={onSaved} />);
    fireEvent.click(
      day("Viernes").getByRole("button", { name: "Agregar franja" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar horario" }));

    await vi.waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(api.replaceWeeklyHours).toHaveBeenCalledWith([
      { weekday: 1, startTime: "09:00", endTime: "12:30" },
      { weekday: 5, startTime: "09:00", endTime: "12:00" },
    ]);
  });

  it("rechaza una franja que termina antes de empezar", () => {
    render(<HoursEditor hours={hours} onSaved={() => {}} />);
    fireEvent.change(day("Lunes").getByLabelText("Hasta"), {
      target: { value: "08:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar horario" }));
    expect(
      screen.getByText("Cada franja tiene que terminar después de empezar."),
    ).toBeInTheDocument();
    expect(api.replaceWeeklyHours).not.toHaveBeenCalled();
  });

  it("rechaza franjas superpuestas", () => {
    render(<HoursEditor hours={hours} onSaved={() => {}} />);
    fireEvent.click(
      day("Lunes").getByRole("button", { name: "Agregar franja" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Guardar horario" }));
    expect(
      screen.getByText("Hay franjas superpuestas el lunes."),
    ).toBeInTheDocument();
    expect(api.replaceWeeklyHours).not.toHaveBeenCalled();
  });

  it("quita una franja", async () => {
    vi.mocked(api.replaceWeeklyHours).mockResolvedValue();
    render(<HoursEditor hours={hours} onSaved={() => {}} />);
    fireEvent.click(day("Lunes").getByRole("button", { name: "Quitar" }));
    expect(day("Lunes").getByText("Cerrado")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Guardar horario" }));
    await vi.waitFor(() =>
      expect(api.replaceWeeklyHours).toHaveBeenCalledWith([]),
    );
  });

  it("muestra un resumen plegado de cada día", () => {
    render(<HoursEditor hours={hours} onSaved={() => {}} />);
    expect(screen.getByText("09:00–12:30")).toBeInTheDocument();
    expect(screen.getAllByText("Cerrado").length).toBeGreaterThan(0);
  });
});
