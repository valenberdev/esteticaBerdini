import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "../../src/admin/api";
import NotificationsCard from "../../src/admin/NotificationsCard";
import * as push from "../../src/lib/push";

vi.mock("../../src/lib/push", () => ({
  isStandalone: vi.fn(),
  pushSupported: vi.fn(),
  notificationPermission: vi.fn(),
  subscribeToPush: vi.fn(),
}));

vi.mock("../../src/admin/api", () => ({
  getNotificationStatus: vi.fn(),
  savePushSubscription: vi.fn(),
}));

const emptyStatus: api.NotificationStatus = {
  subscriptions: 0,
  lastOkAt: null,
  lastError: null,
};

describe("NotificationsCard", () => {
  beforeEach(() => {
    vi.mocked(push.isStandalone).mockReturnValue(true);
    vi.mocked(push.pushSupported).mockReturnValue(true);
    vi.mocked(push.notificationPermission).mockReturnValue("default");
    vi.mocked(api.getNotificationStatus).mockResolvedValue(emptyStatus);
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it("si la app no está instalada, explica cómo instalarla", async () => {
    vi.mocked(push.isStandalone).mockReturnValue(false);
    render(<NotificationsCard />);
    expect(
      await screen.findByText(/Compartir → Agregar a inicio/),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Activar notificaciones" }),
    ).not.toBeInTheDocument();
  });

  it("activa las notificaciones y guarda la suscripción", async () => {
    const subscription = {
      endpoint: "https://web.push.apple.com/x",
      keys: { p256dh: "k", auth: "a" },
    };
    vi.mocked(push.subscribeToPush).mockResolvedValue(subscription);
    vi.mocked(api.savePushSubscription).mockResolvedValue();
    render(<NotificationsCard />);

    fireEvent.click(
      await screen.findByRole("button", { name: "Activar notificaciones" }),
    );

    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      ...emptyStatus,
      subscriptions: 1,
    });
    vi.mocked(push.notificationPermission).mockReturnValue("granted");
    expect(
      await screen.findByText("Notificaciones activadas en 1 dispositivo."),
    ).toBeInTheDocument();
    expect(push.subscribeToPush).toHaveBeenCalledWith("test-vapid");
    expect(api.savePushSubscription).toHaveBeenCalledWith(subscription);
  });

  it("muestra el último error de envío", async () => {
    vi.mocked(push.notificationPermission).mockReturnValue("granted");
    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      subscriptions: 1,
      lastOkAt: null,
      lastError: { message: "subscription gone", at: "2026-12-08T12:00:00Z" },
    });
    render(<NotificationsCard />);
    expect(
      await screen.findByText(/Hubo un problema con las notificaciones/),
    ).toBeInTheDocument();
    expect(screen.getByText(/subscription gone/)).toBeInTheDocument();
  });

  it("avisa si se bloquearon las notificaciones", async () => {
    vi.mocked(push.subscribeToPush).mockRejectedValue(
      new Error("PERMISSION_DENIED"),
    );
    render(<NotificationsCard />);
    fireEvent.click(
      await screen.findByRole("button", { name: "Activar notificaciones" }),
    );
    expect(
      await screen.findByText(/Bloqueaste las notificaciones/),
    ).toBeInTheDocument();
  });

  it("con hideWhenActive se oculta si ya están activadas", async () => {
    vi.mocked(push.notificationPermission).mockReturnValue("granted");
    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      ...emptyStatus,
      subscriptions: 2,
    });
    const { container } = render(<NotificationsCard hideWhenActive />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(api.getNotificationStatus).toHaveBeenCalled();
    expect(container).toBeEmptyDOMElement();
  });

  it("con hideWhenActive muestra el botón si no están activadas", async () => {
    render(<NotificationsCard hideWhenActive />);
    expect(
      await screen.findByRole("button", { name: "Activar notificaciones" }),
    ).toBeInTheDocument();
  });

  it("con hideWhenActive muestra el error aunque estén activadas", async () => {
    vi.mocked(push.notificationPermission).mockReturnValue("granted");
    vi.mocked(api.getNotificationStatus).mockResolvedValue({
      subscriptions: 1,
      lastOkAt: null,
      lastError: { message: "subscription gone", at: "2026-12-08T12:00:00Z" },
    });
    render(<NotificationsCard hideWhenActive />);
    expect(
      await screen.findByText(/Hubo un problema con las notificaciones/),
    ).toBeInTheDocument();
  });
});
