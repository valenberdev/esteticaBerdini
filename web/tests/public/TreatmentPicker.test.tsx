import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import TreatmentPicker from "../../src/public/TreatmentPicker";
import type { Treatment } from "../../src/types";

const treatments: Treatment[] = [
  {
    id: 1,
    slug: "extensiones-pestanas",
    name: "Extensiones de pestañas",
    description: "",
    durationMin: 90,
    priceArs: null,
  },
  {
    id: 2,
    slug: "laminado-cejas",
    name: "Laminado de cejas",
    description: "",
    durationMin: 60,
    priceArs: null,
  },
  {
    id: 4,
    slug: "dermaplaning",
    name: "Dermaplaning",
    description: "Piel más lisa.",
    durationMin: 60,
    priceArs: 15000,
  },
];

describe("TreatmentPicker", () => {
  it("muestra cada tratamiento con su duración", () => {
    render(
      <TreatmentPicker
        treatments={treatments}
        showPrices={false}
        selectedId={null}
        onSelect={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Extensiones de pestañas/ }),
    ).toHaveTextContent("1 h 30");
    expect(
      screen.getByRole("button", { name: /Dermaplaning/ }),
    ).toHaveTextContent("Piel más lisa.");
  });

  it("avisa el tratamiento elegido", () => {
    const onSelect = vi.fn();
    render(
      <TreatmentPicker
        treatments={treatments}
        showPrices={false}
        selectedId={null}
        onSelect={onSelect}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Dermaplaning/ }));
    expect(onSelect).toHaveBeenCalledWith(4);
  });

  it("marca el tratamiento elegido", () => {
    render(
      <TreatmentPicker
        treatments={treatments}
        showPrices={false}
        selectedId={4}
        onSelect={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Dermaplaning/ }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: /^Laminado de cejas/ }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  it("muestra precios solo si están habilitados", () => {
    const { unmount } = render(
      <TreatmentPicker
        treatments={treatments}
        showPrices={false}
        selectedId={null}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.queryByText(/15\.000/)).not.toBeInTheDocument();
    unmount();
    render(
      <TreatmentPicker
        treatments={treatments}
        showPrices
        selectedId={null}
        onSelect={vi.fn()}
      />,
    );
    expect(screen.getByText(/15\.000/)).toBeInTheDocument();
  });
});
