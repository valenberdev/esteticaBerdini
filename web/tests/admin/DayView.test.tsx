import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { AgendaItem } from "../../src/admin/api";
import DayView from "../../src/admin/DayView";

const item = (
  id: string,
  firstName: string,
  startsAt: string,
  endsAt: string,
): AgendaItem => ({
  id,
  firstName,
  lastName: "Pérez",
  phoneE164: null,
  treatmentId: 4,
  includesLaminado: id === "b",
  startsAt,
  endsAt,
  bufferMin: 15,
  status: "confirmed",
  createdBy: "client",
  cancelledBy: null,
  manageToken: "t",
  reminderSentAt: null,
  treatmentName: "Dermaplaning",
});

const renderDay = (
  items: AgendaItem[],
  blocks = [] as {
    id: number;
    startsAt: string;
    endsAt: string;
    reason: string;
  }[],
) =>
  render(
    <MemoryRouter>
      <DayView items={items} blocks={blocks} />
    </MemoryRouter>,
  );

describe("DayView", () => {
  it("lista turnos y bloqueos en orden de horario", () => {
    renderDay(
      [
        item("b", "María", "2026-12-08T13:15:00Z", "2026-12-08T15:15:00Z"),
        item("a", "Ana", "2026-12-08T12:00:00Z", "2026-12-08T13:00:00Z"),
      ],
      [
        {
          id: 1,
          startsAt: "2026-12-08T16:15:00Z",
          endsAt: "2026-12-08T18:30:00Z",
          reason: "trámite",
        },
      ],
    );
    const rows = screen.getAllByRole("listitem").map((li) => li.textContent);
    expect(rows[0]).toContain("09:00–10:00");
    expect(rows[0]).toContain("Ana Pérez");
    expect(rows[1]).toContain("Dermaplaning + Laminado de cejas");
    expect(rows[2]).toContain("Bloqueado 13:15–15:30 · trámite");
  });

  it("muestra los bloqueos de día completo", () => {
    renderDay(
      [],
      [
        {
          id: 1,
          startsAt: "2026-12-08T03:00:00Z",
          endsAt: "2026-12-09T03:00:00Z",
          reason: "",
        },
      ],
    );
    expect(screen.getByText("Bloqueado todo el día")).toBeInTheDocument();
  });

  it("avisa cuando no hay nada", () => {
    renderDay([]);
    expect(screen.getByText("Sin turnos")).toBeInTheDocument();
  });
});
