import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ClientForm from "../../src/public/ClientForm";

const fill = (firstName: string, lastName: string, phone: string) => {
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: firstName },
  });
  fireEvent.change(screen.getByLabelText("Apellido"), {
    target: { value: lastName },
  });
  fireEvent.change(screen.getByLabelText("Celular"), {
    target: { value: phone },
  });
  fireEvent.click(screen.getByRole("button", { name: "Reservar turno" }));
};

describe("ClientForm", () => {
  it("rechaza un teléfono inválido", () => {
    const onSubmit = vi.fn();
    render(<ClientForm submitting={false} error={null} onSubmit={onSubmit} />);
    fill("María", "Pérez", "123");
    expect(screen.getByText(/Revisá el teléfono/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("pide nombre y apellido", () => {
    const onSubmit = vi.fn();
    render(<ClientForm submitting={false} error={null} onSubmit={onSubmit} />);
    fill("  ", "Pérez", "291 412-3456");
    expect(
      screen.getByText("Completá tu nombre y apellido."),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("envía los datos con el teléfono normalizado", () => {
    const onSubmit = vi.fn();
    render(<ClientForm submitting={false} error={null} onSubmit={onSubmit} />);
    fill(" María ", "Pérez", "291 15 4123456");
    expect(onSubmit).toHaveBeenCalledWith({
      firstName: "María",
      lastName: "Pérez",
      phoneE164: "+5492914123456",
    });
  });

  it("muestra el error del servidor y bloquea mientras envía", () => {
    render(
      <ClientForm
        submitting
        error="Ese horario se acaba de ocupar. Elegí otro, por favor."
        onSubmit={() => {}}
      />,
    );
    expect(
      screen.getByText(
        "Ese horario se acaba de ocupar. Elegí otro, por favor.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reservando…" })).toBeDisabled();
  });
});
