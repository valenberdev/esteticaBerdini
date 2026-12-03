import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DayPicker from "../../src/public/DayPicker";

describe("DayPicker", () => {
  it("no ofrece hoy ni los días cerrados", () => {
    render(
      <DayPicker
        today="2026-12-10"
        openWeekdays={[1, 2, 3, 4]}
        minDaysAhead={1}
        bookingHorizonDays={60}
        selected={null}
        onSelect={() => {}}
      />,
    );
    expect(
      screen.queryByRole("button", { name: "jueves 10/12" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "viernes 11/12" }),
    ).not.toBeInTheDocument();
    expect(screen.getAllByRole("button")[0]).toHaveTextContent("lunes 14/12");
  });

  it("avisa el día elegido y lo marca", () => {
    const onSelect = vi.fn();
    const { rerender } = render(
      <DayPicker
        today="2026-12-10"
        openWeekdays={[1, 2, 3, 4]}
        minDaysAhead={1}
        bookingHorizonDays={60}
        selected={null}
        onSelect={onSelect}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "martes 15/12" }));
    expect(onSelect).toHaveBeenCalledWith("2026-12-15");
    rerender(
      <DayPicker
        today="2026-12-10"
        openWeekdays={[1, 2, 3, 4]}
        minDaysAhead={1}
        bookingHorizonDays={60}
        selected="2026-12-15"
        onSelect={onSelect}
      />,
    );
    expect(
      screen.getByRole("button", { name: "martes 15/12" }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});
