import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import LaminadoStep from "../../src/public/LaminadoStep";

describe("LaminadoStep", () => {
  it("muestra la duración de cada opción", () => {
    render(
      <LaminadoStep
        durationMin={60}
        comboDurationMin={120}
        selected={null}
        onChoose={vi.fn()}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Sí, sumar laminado/ }),
    ).toHaveTextContent("Duración total: 2 h");
    expect(
      screen.getByRole("button", { name: /No, gracias/ }),
    ).toHaveTextContent("Duración: 1 h");
  });

  it("avisa la opción elegida", () => {
    const onChoose = vi.fn();
    render(
      <LaminadoStep
        durationMin={60}
        comboDurationMin={120}
        selected={null}
        onChoose={onChoose}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Sí, sumar laminado/ }));
    fireEvent.click(screen.getByRole("button", { name: /No, gracias/ }));
    expect(onChoose).toHaveBeenNthCalledWith(1, true);
    expect(onChoose).toHaveBeenNthCalledWith(2, false);
  });

  it("marca la opción elegida antes", () => {
    render(
      <LaminadoStep
        durationMin={60}
        comboDurationMin={120}
        selected={false}
        onChoose={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: /No, gracias/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(
      screen.getByRole("button", { name: /Sí, sumar laminado/ }),
    ).toHaveAttribute("aria-pressed", "false");
  });
});
