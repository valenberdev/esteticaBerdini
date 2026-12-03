import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import RequireAuth from "../../src/admin/RequireAuth";
import { useSession } from "../../src/admin/useSession";

vi.mock("../../src/admin/useSession", () => ({ useSession: vi.fn() }));

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route path="/admin/login" element={<p>Pantalla de login</p>} />
        <Route path="/admin" element={<RequireAuth />}>
          <Route index element={<p>Contenido del panel</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("RequireAuth", () => {
  it("sin sesión redirige al login", () => {
    vi.mocked(useSession).mockReturnValue({ session: null, loading: false });
    renderAt();
    expect(screen.getByText("Pantalla de login")).toBeInTheDocument();
  });

  it("con sesión muestra el contenido", () => {
    vi.mocked(useSession).mockReturnValue({
      session: {} as never,
      loading: false,
    });
    renderAt();
    expect(screen.getByText("Contenido del panel")).toBeInTheDocument();
  });

  it("mientras verifica no muestra nada protegido", () => {
    vi.mocked(useSession).mockReturnValue({ session: null, loading: true });
    renderAt();
    expect(screen.queryByText("Contenido del panel")).not.toBeInTheDocument();
    expect(screen.queryByText("Pantalla de login")).not.toBeInTheDocument();
  });
});
