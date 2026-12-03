import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AgendaPage from "../../src/admin/AgendaPage";
import * as api from "../../src/admin/api";

vi.mock("../../src/admin/api", () => ({
  listAppointments: vi.fn(),
  listBlocks: vi.fn(),
  listWeeklyHours: vi.fn(),
  getNotificationStatus: vi.fn(),
  savePushSubscription: vi.fn(),
}));

vi.mock("../../src/lib/push", () => ({
  isStandalone: () => true,
  pushSupported: () => true,
  notificationPermission: () => "granted",
  subscribeToPush: vi.fn(),
}));

describe("AgendaPage", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-08T13:00:00Z"));
    vi.mocked(api.listAppointments).mockResolvedValue([]);
    vi.mocked(api.listBlocks).mockResolvedValue([]);
    vi.mocked(api.listWeeklyHours).mockResolvedValue([
      { weekday: 1, startTime: "09:00:00", endTime: "12:30:00" },
      { weekday: 2, startTime: "09:00:00", endTime: "12:30:00" },
      { weekday: 3, startTime: "09:00:00", endTime: "12:30:00" },
      { weekday: 4, startTime: "09:00:00", endTime: "12:30:00" },
    ]);
    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      subscriptions: 1,
      lastOkAt: null,
      lastError: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("arranca en la semana actual y cambia a día y mes", async () => {
    render(
      <MemoryRouter>
        <AgendaPage />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole("heading", { name: "Semana del lunes 7/12" }),
    ).toBeInTheDocument();
    expect(api.listAppointments).toHaveBeenCalledWith(
      "2026-12-07T03:00:00.000Z",
      "2026-12-14T03:00:00.000Z",
    );

    fireEvent.click(screen.getByRole("button", { name: "Día" }));
    expect(
      await screen.findByRole("heading", { name: "martes 8/12" }),
    ).toBeInTheDocument();
    expect(api.listAppointments).toHaveBeenLastCalledWith(
      "2026-12-08T03:00:00.000Z",
      "2026-12-09T03:00:00.000Z",
    );

    fireEvent.click(screen.getByRole("button", { name: "Mes" }));
    expect(
      await screen.findByRole("heading", { name: "diciembre de 2026" }),
    ).toBeInTheDocument();
  });

  it("navega a la semana siguiente", async () => {
    render(
      <MemoryRouter>
        <AgendaPage />
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Siguiente" }));
    expect(
      await screen.findByRole("heading", { name: "Semana del lunes 14/12" }),
    ).toBeInTheDocument();
  });

  it("respeta la vista y la fecha de la URL", async () => {
    render(
      <MemoryRouter initialEntries={["/admin?vista=dia&fecha=2026-12-09"]}>
        <AgendaPage />
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole("heading", { name: "miércoles 9/12" }),
    ).toBeInTheDocument();
  });
});
