import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/public/api";
import ManageBookingPage from "../../src/public/ManageBookingPage";

vi.mock("../../src/public/api", () => ({
  getBooking: vi.fn(),
  cancelBooking: vi.fn(),
}));

const booking: api.BookingView = {
  firstName: "María",
  treatmentName: "Dermaplaning",
  includesLaminado: false,
  startsAt: "2026-12-08T12:00:00Z",
  endsAt: "2026-12-08T13:00:00Z",
  status: "confirmed",
  canCancel: true,
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={["/turno/tok123"]}>
      <Routes>
        <Route path="/turno/:token" element={<ManageBookingPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe("ManageBookingPage", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("avisa si el token no existe", async () => {
    vi.mocked(api.getBooking).mockResolvedValue(null);
    renderPage();
    expect(
      await screen.findByRole("heading", { name: "No encontramos este turno" }),
    ).toBeInTheDocument();
    expect(api.getBooking).toHaveBeenCalledWith("tok123");
  });

  it("muestra el turno y lo cancela después de confirmar", async () => {
    vi.mocked(api.getBooking).mockResolvedValue(booking);
    vi.mocked(api.cancelBooking).mockResolvedValue();
    renderPage();

    expect(
      await screen.findByText("Dermaplaning · martes 8/12, 09:00"),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar turno" }));
    expect(api.cancelBooking).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));

    expect(
      await screen.findByText("Tu turno fue cancelado."),
    ).toBeInTheDocument();
    expect(api.cancelBooking).toHaveBeenCalledWith("tok123");
  });

  it("permite arrepentirse antes de cancelar", async () => {
    vi.mocked(api.getBooking).mockResolvedValue(booking);
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: "Cancelar turno" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "No, mantener" }));
    expect(
      screen.getByRole("button", { name: "Cancelar turno" }),
    ).toBeInTheDocument();
  });

  it("con menos de 24 h no ofrece cancelar", async () => {
    vi.mocked(api.getBooking).mockResolvedValue({
      ...booking,
      canCancel: false,
    });
    renderPage();
    expect(
      await screen.findByText(
        "Ya no se puede cancelar desde acá: escribile a Andrea por WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cancelar turno" }),
    ).not.toBeInTheDocument();
  });

  it("si ya está cancelado, ofrece sacar otro turno", async () => {
    vi.mocked(api.getBooking).mockResolvedValue({
      ...booking,
      status: "cancelled",
      canCancel: false,
    });
    renderPage();
    expect(
      await screen.findByText("Este turno está cancelado."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Sacar otro turno" }),
    ).toHaveAttribute("href", "/reservar");
  });

  it("muestra el error si la cancelación falla", async () => {
    vi.mocked(api.getBooking).mockResolvedValue(booking);
    vi.mocked(api.cancelBooking).mockRejectedValue({
      code: "P0001",
      message: "CANCEL_TOO_LATE",
    });
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: "Cancelar turno" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Sí, cancelar" }));
    expect(
      await screen.findByText(
        "Ya no se puede cancelar desde acá: escribile a Andrea por WhatsApp.",
      ),
    ).toBeInTheDocument();
  });
});
