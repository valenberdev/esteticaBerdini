import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import type { AgendaItem } from "../../src/admin/api";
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
});
