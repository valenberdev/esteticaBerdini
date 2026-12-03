import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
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

const Harness = ({ showPrices = false }: { showPrices?: boolean }) => {
  const [selection, setSelection] = useState<{
    treatmentId: number | null;
    withLaminado: boolean;
  }>({
    treatmentId: null,
    withLaminado: false,
  });
  return (
    <TreatmentPicker
      treatments={treatments}
      comboDurationMin={120}
      showPrices={showPrices}
      selectedId={selection.treatmentId}
      withLaminado={selection.withLaminado}
      onChange={setSelection}
    />
  );
};

describe("TreatmentPicker", () => {
  it("no ofrece sumar laminado si no hay tratamiento elegido", () => {
    render(<Harness />);
    expect(
      screen.queryByLabelText(/Sumar laminado de cejas/),
    ).not.toBeInTheDocument();
  });

  it("ofrece sumar laminado y muestra la duración del combo", () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText(/Dermaplaning/));
    expect(screen.getByText("Duración: 1 h")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Sumar laminado de cejas/));
    expect(screen.getByText("Duración: 2 h")).toBeInTheDocument();
  });

  it("no ofrece sumar laminado al propio laminado", () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText(/^Laminado de cejas/));
    expect(
      screen.queryByLabelText(/Sumar laminado de cejas/),
    ).not.toBeInTheDocument();
  });

  it("cambiar de tratamiento desmarca el laminado", () => {
    render(<Harness />);
    fireEvent.click(screen.getByLabelText(/Dermaplaning/));
    fireEvent.click(screen.getByLabelText(/Sumar laminado de cejas/));
    fireEvent.click(screen.getByLabelText(/Extensiones de pestañas/));
    expect(screen.getByLabelText(/Sumar laminado de cejas/)).not.toBeChecked();
    expect(screen.getByText("Duración: 1 h 30")).toBeInTheDocument();
  });

  it("muestra precios solo si están habilitados", () => {
    const { unmount } = render(<Harness />);
    expect(screen.queryByText(/15\.000/)).not.toBeInTheDocument();
    unmount();
    render(<Harness showPrices />);
    expect(screen.getByText(/15\.000/)).toBeInTheDocument();
  });
});
