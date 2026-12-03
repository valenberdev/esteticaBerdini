import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as auth from "../../src/admin/auth";
import LoginPage from "../../src/admin/LoginPage";

vi.mock("../../src/admin/auth", () => ({ signIn: vi.fn() }));

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={["/admin/login"]}>
      <Routes>
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin" element={<p>Panel</p>} />
      </Routes>
    </MemoryRouter>,
  );

const submit = (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText("Email"), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText("Contraseña"), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: "Entrar" }));
};

describe("LoginPage", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("muestra un error si las credenciales son incorrectas", async () => {
    vi.mocked(auth.signIn).mockRejectedValue(
      new Error("Invalid login credentials"),
    );
    renderLogin();
    submit("andrea@example.com", "mal");
    expect(
      await screen.findByText("Email o contraseña incorrectos."),
    ).toBeInTheDocument();
  });

  it("entra al panel si las credenciales son correctas", async () => {
    vi.mocked(auth.signIn).mockResolvedValue();
    renderLogin();
    submit("andrea@example.com", "bien");
    expect(await screen.findByText("Panel")).toBeInTheDocument();
    expect(auth.signIn).toHaveBeenCalledWith("andrea@example.com", "bien");
  });
});
