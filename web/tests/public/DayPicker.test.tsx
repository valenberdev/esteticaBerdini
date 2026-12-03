import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import DayPicker from "../../src/public/DayPicker";

const props = {
  today: "2026-12-10",
  openWeekdays: [1, 2, 3, 4],
  minDaysAhead: 1,
  bookingHorizonDays: 60,
  selected: null,
  onSelect: () => {},
};

describe("DayPicker", () => {
  it("muestra el mes y deshabilita hoy y los días cerrados", () => {
    render(<DayPicker {...props} />);
    expect(screen.getByText("diciembre de 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "jueves 10/12" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "viernes 11/12" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "lunes 14/12" })).toBeEnabled();
  });

  it("avisa el día elegido y lo marca", () => {
    const onSelect = vi.fn();
    const { rerender } = render(<DayPicker {...props} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "martes 15/12" }));
    expect(onSelect).toHaveBeenCalledWith("2026-12-15");
    rerender(
      <DayPicker {...props} onSelect={onSelect} selected="2026-12-15" />,
    );
    expect(
      screen.getByRole("button", { name: "martes 15/12" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("navega entre meses dentro del horizonte", () => {
    render(<DayPicker {...props} />);
    expect(screen.getByRole("button", { name: "Mes anterior" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    expect(screen.getByText("enero de 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "lunes 4/1" })).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Mes siguiente" }));
    expect(screen.getByText("febrero de 2027")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "lunes 8/2" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "martes 9/2" })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Mes siguiente" }),
    ).toBeDisabled();
  });
});
