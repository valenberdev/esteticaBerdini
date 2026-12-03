import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import SettingsPage from "../../src/admin/SettingsPage";

vi.mock("../../src/admin/api", () => ({
  getSettings: vi.fn(),
  listAllTreatments: vi.fn(),
  listWeeklyHours: vi.fn(),
  updateSettings: vi.fn(),
  updateTreatment: vi.fn(),
  replaceWeeklyHours: vi.fn(),
  getNotificationStatus: vi.fn(),
  savePushSubscription: vi.fn(),
}));

vi.mock("../../src/lib/push", () => ({
  isStandalone: () => true,
  pushSupported: () => true,
  notificationPermission: () => "granted",
  subscribeToPush: vi.fn(),
}));

describe("SettingsPage", () => {
  it("muestra todas las secciones", async () => {
    vi.mocked(api.getSettings).mockResolvedValue({
      comboDurationMin: 120,
      bufferMin: 15,
      slotStepMin: 15,
      maxActivePerPhone: 2,
      cancelLimitHours: 24,
      minDaysAhead: 1,
      bookingHorizonDays: 60,
      reminderHoursBefore: 2,
      showPrices: false,
    });
    vi.mocked(api.listAllTreatments).mockResolvedValue([]);
    vi.mocked(api.listWeeklyHours).mockResolvedValue([]);
    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      subscriptions: 1,
      lastOkAt: null,
      lastError: null,
    });

    render(<SettingsPage />);

    expect(
      await screen.findByRole("heading", { name: "Reservas y avisos" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Tratamientos" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Horario de atención" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Notificaciones" }),
    ).toBeInTheDocument();
  });
});
