import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import StepSummary from "../../src/public/StepSummary";

describe("StepSummary", () => {
  it("muestra la etiqueta y el valor elegido", () => {
    render(
      <StepSummary
        label="Tratamiento"
        value="Dermaplaning"
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Tratamiento")).toBeInTheDocument();
    expect(screen.getByText("Dermaplaning")).toBeInTheDocument();
  });

  it("avisa cuando la clienta quiere cambiar el paso", () => {
    const onChange = vi.fn();
    render(
      <StepSummary
        label="Tratamiento"
        value="Dermaplaning"
        onChange={onChange}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Cambiar tratamiento" }),
    );
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
