import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import App from "../src/App";

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

describe("App", () => {
  it("muestra la portada", () => {
    renderAt("/");
    expect(
      screen.getByRole("heading", { name: "Estética Andrea Berdini" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Reservar turno" }),
    ).toHaveAttribute("href", "/reservar");
  });

  it("muestra 404 en rutas inexistentes", () => {
    renderAt("/ruta-inexistente");
    expect(
      screen.getByRole("heading", { name: "Página no encontrada" }),
    ).toBeInTheDocument();
  });
});
