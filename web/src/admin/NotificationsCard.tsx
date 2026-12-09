import { useCallback, useEffect, useState } from "react";
import { formatTurno } from "../lib/dates";
import {
  isStandalone,
  notificationPermission,
  pushSupported,
  subscribeToPush,
} from "../lib/push";
import {
  getNotificationStatus,
  type NotificationStatus,
  savePushSubscription,
} from "./api";

type Props = {
  hideWhenActive?: boolean;
};

export default function NotificationsCard({ hideWhenActive = false }: Props) {
  const [status, setStatus] = useState<NotificationStatus | null>(null);
  const [activating, setActivating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = useCallback(() => {
    getNotificationStatus()
      .then(setStatus)
      .catch(() =>
        setError("No pudimos leer el estado de las notificaciones."),
      );
  }, []);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const activate = async () => {
    setActivating(true);
    setError(null);
    try {
      const subscription = await subscribeToPush(
        import.meta.env.VITE_VAPID_PUBLIC_KEY,
      );
      await savePushSubscription(subscription);
      loadStatus();
    } catch (caught) {
      setError(
        caught instanceof Error && caught.message === "PERMISSION_DENIED"
          ? "Bloqueaste las notificaciones. Activalas en Ajustes → Notificaciones → Andrea Berdini."
          : "No se pudieron activar las notificaciones. Probá de nuevo.",
      );
    } finally {
      setActivating(false);
    }
  };

  if (!isStandalone()) {
    return (
      <section className="card">
        <h2>Notificaciones</h2>
        <p>
          Para recibir avisos, instalá la app: en Safari tocá Compartir →
          Agregar a inicio, y abrila desde el ícono.
        </p>
      </section>
    );
  }

  if (!pushSupported()) {
    return (
      <section className="card">
        <h2>Notificaciones</h2>
        <p>Este dispositivo no admite notificaciones.</p>
      </section>
    );
  }

  const active =
    status !== null &&
    status.subscriptions > 0 &&
    notificationPermission() === "granted";

  if (
    hideWhenActive &&
    !error &&
    (status === null || (active && !status.lastError))
  ) {
    return null;
  }

  return (
    <section className="card">
      <h2>Notificaciones</h2>
      {active ? (
        <p>
          Notificaciones activadas en {status.subscriptions}{" "}
          {status.subscriptions === 1 ? "dispositivo" : "dispositivos"}.
        </p>
      ) : (
        <button
          className="button"
          type="button"
          onClick={activate}
          disabled={activating || status === null}
        >
          {activating ? "Activando…" : "Activar notificaciones"}
        </button>
      )}
      {status?.lastOkAt && (
        <p className="note">
          Último aviso enviado: {formatTurno(status.lastOkAt)}
        </p>
      )}
      {status?.lastError && (
        <p className="error" role="alert">
          Hubo un problema con las notificaciones: {status.lastError.message} (
          {formatTurno(status.lastError.at)})
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
