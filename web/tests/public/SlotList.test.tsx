import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SlotList from "../../src/public/SlotList";

const slots = [
  { startsAt: "2026-12-08T12:00:00Z", endsAt: "2026-12-08T13:00:00Z" },
  { startsAt: "2026-12-08T13:15:00Z", endsAt: "2026-12-08T14:15:00Z" },
];

describe("SlotList", () => {
  it("muestra los horarios en hora argentina y avisa el elegido", () => {
    const onSelect = vi.fn();
    render(
      <SlotList
        slots={slots}
        loading={false}
        selected={null}
        onSelect={onSelect}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "10:15" }));
    expect(screen.getByRole("button", { name: "09:00" })).toBeInTheDocument();
    expect(onSelect).toHaveBeenCalledWith("2026-12-08T13:15:00Z");
  });

  it("avisa cuando no quedan horarios", () => {
    render(
      <SlotList
        slots={[]}
        loading={false}
        selected={null}
        onSelect={() => {}}
      />,
    );
    expect(
      screen.getByText("No quedan horarios ese día. Probá con otro."),
    ).toBeInTheDocument();
  });

  it("muestra que está buscando", () => {
    render(<SlotList slots={[]} loading selected={null} onSelect={() => {}} />);
    expect(screen.getByText("Buscando horarios…")).toBeInTheDocument();
  });
});
