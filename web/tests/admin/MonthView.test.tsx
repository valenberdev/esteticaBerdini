import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { monthGrid } from "../../src/admin/agenda";
import MonthView from "../../src/admin/MonthView";

describe("MonthView", () => {
  it("muestra la cantidad de turnos y abre el día", () => {
    const onSelectDay = vi.fn();
    render(
      <MonthView
        grid={monthGrid(2026, 12)}
        month="2026-12"
        counts={{ "2026-12-08": 3 }}
        onSelectDay={onSelectDay}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "martes 8/12, 3 turnos" }),
    );
    expect(onSelectDay).toHaveBeenCalledWith("2026-12-08");
  });

  it("marca los días de otros meses", () => {
    render(
      <MonthView
        grid={monthGrid(2026, 12)}
        month="2026-12"
        counts={{}}
        onSelectDay={() => {}}
      />,
    );
    expect(screen.getByRole("button", { name: "lunes 30/11" })).toHaveClass(
      "outside",
    );
  });
});
