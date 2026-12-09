import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import AdminLayout from "../../src/admin/AdminLayout";

vi.mock("../../src/admin/auth", () => ({ signOut: vi.fn() }));

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<p>Agenda</p>} />
          <Route path="turno/:id" element={<p>Detalle</p>} />
          <Route path="bloqueos" element={<p>Bloqueos</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("AdminLayout", () => {
  it("marca la pestaña Agenda dentro del detalle de un turno", () => {
    renderAt("/admin/turno/a1");
    expect(screen.getByRole("link", { name: "Agenda" })).toHaveClass("active");
  });

  it("no marca la pestaña Agenda en bloqueos", () => {
    renderAt("/admin/bloqueos");
    expect(screen.getByRole("link", { name: "Agenda" })).not.toHaveClass(
      "active",
    );
    expect(screen.getByRole("link", { name: "Bloqueos" })).toHaveClass(
      "active",
    );
  });
});
