import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/public/api";
import BookingPage from "../../src/public/BookingPage";

vi.mock("../../src/public/api", () => ({
  getCatalog: vi.fn(),
  getSlots: vi.fn(),
  createBooking: vi.fn(),
}));

const catalog: api.Catalog = {
  treatments: [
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
      description: "",
      durationMin: 60,
      priceArs: null,
    },
  ],
  comboDurationMin: 120,
  minDaysAhead: 1,
  bookingHorizonDays: 60,
  showPrices: false,
  openWeekdays: [1, 2, 3, 4],
};

const slot = {
  startsAt: "2026-12-08T12:00:00Z",
  endsAt: "2026-12-08T13:00:00Z",
};

const renderPage = () =>
  render(
    <MemoryRouter>
      <BookingPage />
    </MemoryRouter>,
  );

const chooseUntilForm = async () => {
  fireEvent.click(await screen.findByLabelText(/Dermaplaning/));
  fireEvent.click(screen.getByRole("button", { name: "martes 8/12" }));
  fireEvent.click(await screen.findByRole("button", { name: "09:00" }));
  fireEvent.change(screen.getByLabelText("Nombre"), {
    target: { value: "María" },
  });
  fireEvent.change(screen.getByLabelText("Apellido"), {
    target: { value: "Pérez" },
  });
  fireEvent.change(screen.getByLabelText("Celular"), {
    target: { value: "291 412-3456" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Reservar turno" }));
};

describe("BookingPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-07T13:00:00Z"));
    vi.mocked(api.getCatalog).mockResolvedValue(catalog);
    vi.mocked(api.getSlots).mockResolvedValue([slot]);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("reserva de punta a punta y muestra el link de gestión", async () => {
    vi.mocked(api.createBooking).mockResolvedValue({
      appointmentId: "a1",
      manageToken: "tok123",
    });
    renderPage();
    await chooseUntilForm();

    expect(api.getSlots).toHaveBeenCalledWith("2026-12-08", 4, false);
    expect(api.createBooking).toHaveBeenCalledWith({
      treatmentId: 4,
      withLaminado: false,
      startsAt: slot.startsAt,
      firstName: "María",
      lastName: "Pérez",
      phoneE164: "+5492914123456",
    });
    expect(
      await screen.findByRole("heading", {
        name: "¡Listo, tu turno está reservado!",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Dermaplaning · martes 8/12, 09:00"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", {
        name: `${window.location.origin}/turno/tok123`,
      }),
    ).toBeInTheDocument();
  });

  it("si el horario se ocupó, avisa y vuelve a pedir horarios", async () => {
    vi.mocked(api.createBooking).mockRejectedValue({
      code: "P0001",
      message: "SLOT_UNAVAILABLE",
    });
    renderPage();
    await chooseUntilForm();

    expect(
      await screen.findByText(
        "Ese horario se acaba de ocupar. Elegí otro, por favor.",
      ),
    ).toBeInTheDocument();
    expect(api.getSlots).toHaveBeenCalledTimes(2);
    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();
  });

  it("muestra otros errores en el formulario", async () => {
    vi.mocked(api.createBooking).mockRejectedValue({
      code: "P0001",
      message: "PHONE_LIMIT",
    });
    renderPage();
    await chooseUntilForm();

    expect(
      await screen.findByText(
        "Ya tenés el máximo de turnos reservados con este teléfono.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
  });

  it("avisa si no puede cargar los tratamientos", async () => {
    vi.mocked(api.getCatalog).mockRejectedValue(new Error("offline"));
    renderPage();
    expect(
      await screen.findByText(
        "No pudimos cargar los tratamientos. Probá de nuevo en un rato.",
      ),
    ).toBeInTheDocument();
  });
});
