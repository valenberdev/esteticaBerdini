import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { AgendaItem } from "../../src/admin/api";
import type { Block } from "../../src/types";
import WeekView from "../../src/admin/WeekView";

describe("WeekView", () => {
  it("cada turno lleva a su detalle", () => {
    const item = {
      id: "a1",
      firstName: "Ana",
      lastName: "Gómez",
      startsAt: "2026-12-07T12:00:00Z",
    } as AgendaItem;
    render(
      <MemoryRouter>
        <WeekView
          days={["2026-12-07"]}
          groups={{ "2026-12-07": [item] }}
          onSelectDay={() => {}}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "09:00 Ana Gómez" }),
    ).toHaveAttribute("href", "/admin/turno/a1");
  });

  it("muestra los bloqueos de cada día", () => {
    const blocks: Block[] = [
      {
        id: 1,
        startsAt: "2026-12-07T17:00:00Z",
        endsAt: "2026-12-07T19:00:00Z",
        reason: "Capacitación",
      },
      {
        id: 2,
        startsAt: "2026-12-08T03:00:00Z",
        endsAt: "2026-12-10T03:00:00Z",
        reason: "",
      },
    ];
    render(
      <MemoryRouter>
        <WeekView
          days={["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"]}
          groups={{}}
          blocks={blocks}
          onSelectDay={() => {}}
        />
      </MemoryRouter>,
    );
    expect(
      screen.getByText("Bloqueado 14:00–16:00 · Capacitación"),
    ).toBeInTheDocument();
    expect(screen.getAllByText("Bloqueado todo el día")).toHaveLength(2);
  });
});
