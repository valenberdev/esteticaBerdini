import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import BlockForm from "../../src/admin/BlockForm";

vi.mock("../../src/admin/api", () => ({
  listOverlappingAppointments: vi.fn(),
  createBlock: vi.fn(),
}));

const renderForm = (onCreated = vi.fn()) =>
  render(
    <MemoryRouter>
      <BlockForm onCreated={onCreated} />
    </MemoryRouter>,
  );

describe("BlockForm", () => {
  beforeEach(() => {
    vi.mocked(api.listOverlappingAppointments).mockResolvedValue([]);
    vi.mocked(api.createBlock).mockResolvedValue({
      id: 1,
      startsAt: "",
      endsAt: "",
      reason: "",
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("bloquea un rango de días completos", async () => {
    const onCreated = vi.fn();
    renderForm(onCreated);
    fireEvent.change(screen.getByLabelText("Desde el día"), {
      target: { value: "2026-12-21" },
    });
    fireEvent.change(screen.getByLabelText("Hasta el día"), {
      target: { value: "2026-12-31" },
    });
    fireEvent.change(screen.getByLabelText("Motivo (opcional)"), {
      target: { value: "Vacaciones" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Bloquear" }));

    await vi.waitFor(() => expect(onCreated).toHaveBeenCalled());
    expect(api.createBlock).toHaveBeenCalledWith({
      startsAt: "2026-12-21T03:00:00.000Z",
      endsAt: "2027-01-01T03:00:00.000Z",
      reason: "Vacaciones",
    });
  });

  it("valida la franja horaria", () => {
    renderForm();
    fireEvent.click(screen.getByLabelText("Una franja horaria"));
    fireEvent.change(screen.getByLabelText("Fecha"), {
      target: { value: "2026-12-07" },
    });
    fireEvent.change(screen.getByLabelText("Desde las"), {
      target: { value: "15:00" },
    });
    fireEvent.change(screen.getByLabelText("Hasta las"), {
      target: { value: "13:00" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Bloquear" }));
    expect(
      screen.getByText(
        "La hora de fin tiene que ser posterior a la de inicio.",
      ),
    ).toBeInTheDocument();
    expect(api.createBlock).not.toHaveBeenCalled();
  });

  it("avisa de los turnos afectados antes de bloquear", async () => {
    vi.mocked(api.listOverlappingAppointments).mockResolvedValue([
      {
        id: "a1",
        firstName: "Ana",
        lastName: "Gómez",
        startsAt: "2026-12-07T12:00:00Z",
      } as api.AgendaItem,
    ]);
    renderForm();
    fireEvent.change(screen.getByLabelText("Desde el día"), {
      target: { value: "2026-12-07" },
    });
    fireEvent.change(screen.getByLabelText("Hasta el día"), {
      target: { value: "2026-12-07" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Bloquear" }));

    expect(
      await screen.findByText(
        "Tenés 1 turno en ese período. El bloqueo no lo cancela.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "lunes 7/12, 09:00 · Ana Gómez" }),
    ).toHaveAttribute("href", "/admin/turno/a1");
    expect(api.createBlock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Bloquear igual" }));
    await vi.waitFor(() => expect(api.createBlock).toHaveBeenCalled());
  });
});
