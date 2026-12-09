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

const laminado = {
  id: 2,
  slug: "laminado-cejas",
  name: "Laminado de cejas",
  description: "",
  durationMin: 60,
  priceArs: null,
};

const dermaplaning = {
  id: 4,
  slug: "dermaplaning",
  name: "Dermaplaning",
  description: "",
  durationMin: 60,
  priceArs: null,
};

const catalog: api.Catalog = {
  treatments: [laminado, dermaplaning],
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

const reachForm = async () => {
  fireEvent.click(await screen.findByRole("button", { name: /Dermaplaning/ }));
  fireEvent.click(screen.getByRole("button", { name: /No, gracias/ }));
  fireEvent.click(screen.getByRole("button", { name: "martes 8/12" }));
  fireEvent.click(await screen.findByRole("button", { name: "09:00" }));
};

const submitForm = () => {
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
    await reachForm();
    submitForm();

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

  it("muestra un paso por vez y resume el anterior", async () => {
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: /Dermaplaning/ }),
    );

    expect(
      screen.queryByRole("button", { name: /^Laminado de cejas/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Dermaplaning")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cambiar tratamiento" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "martes 8/12" }),
    ).not.toBeInTheDocument();
    expect(document.activeElement).toHaveAttribute(
      "aria-label",
      "Laminado de cejas",
    );
  });

  it("suma el laminado y pide los horarios del combo", async () => {
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: /Dermaplaning/ }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Sí, sumar laminado/ }));

    expect(screen.getByText("Sí · 2 h en total")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "martes 8/12" }));
    await screen.findByRole("button", { name: "09:00" });
    expect(api.getSlots).toHaveBeenCalledWith("2026-12-08", 4, true);
  });

  it("saltea el laminado si el tratamiento es el laminado", async () => {
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: /^Laminado de cejas/ }),
    );

    expect(
      screen.queryByRole("button", { name: /No, gracias/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "martes 8/12" }));
    await screen.findByRole("button", { name: "09:00" });
    expect(api.getSlots).toHaveBeenCalledWith("2026-12-08", 2, false);
  });

  it("no ofrece laminado si no está en el catálogo", async () => {
    vi.mocked(api.getCatalog).mockResolvedValue({
      ...catalog,
      treatments: [dermaplaning],
    });
    renderPage();
    fireEvent.click(
      await screen.findByRole("button", { name: /Dermaplaning/ }),
    );

    expect(
      screen.getByRole("button", { name: "martes 8/12" }),
    ).toBeInTheDocument();
  });

  it("cambiar el tratamiento borra los pasos siguientes", async () => {
    renderPage();
    await reachForm();
    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Cambiar tratamiento" }),
    );
    fireEvent.click(screen.getByRole("button", { name: /^Laminado de cejas/ }));

    expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cambiar día" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "martes 8/12" }),
    ).toBeInTheDocument();
  });

  it("elegir de nuevo el mismo día conserva el horario", async () => {
    renderPage();
    await reachForm();

    fireEvent.click(screen.getByRole("button", { name: "Cambiar día" }));
    fireEvent.click(screen.getByRole("button", { name: "martes 8/12" }));

    expect(screen.getByLabelText("Nombre")).toBeInTheDocument();
    expect(api.getSlots).toHaveBeenCalledTimes(1);
  });

  it("si el horario se ocupó, avisa y vuelve a pedir horarios", async () => {
    vi.mocked(api.createBooking).mockRejectedValue({
      code: "P0001",
      message: "SLOT_UNAVAILABLE",
    });
    renderPage();
    await reachForm();
    submitForm();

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
    await reachForm();
    submitForm();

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
