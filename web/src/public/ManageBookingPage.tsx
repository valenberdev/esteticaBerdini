import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { CheckIcon } from "../Icons";
import { formatTurno } from "../lib/dates";
import { bookingErrorMessage } from "../lib/errors";
import { treatmentLabel } from "../lib/treatments";
import { type BookingView, cancelBooking, getBooking } from "./api";

type LoadState = "loading" | "ready" | "not-found" | "error";

export default function ManageBookingPage() {
  const { token = "" } = useParams();
  const [state, setState] = useState<LoadState>("loading");
  const [booking, setBooking] = useState<BookingView | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [justCancelled, setJustCancelled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBooking(token)
      .then((result) => {
        setBooking(result);
        setState(result ? "ready" : "not-found");
      })
      .catch(() => setState("error"));
  }, [token]);

  const handleCancel = async () => {
    setCancelling(true);
    setError(null);
    try {
      await cancelBooking(token);
      setBooking((current) =>
        current
          ? { ...current, status: "cancelled", canCancel: false }
          : current,
      );
      setJustCancelled(true);
    } catch (caught) {
      setError(
        bookingErrorMessage(caught as { code?: string; message: string }),
      );
    } finally {
      setCancelling(false);
      setConfirming(false);
    }
  };

  if (state === "loading") {
    return (
      <main className="page">
        <p>Cargando…</p>
      </main>
    );
  }

  if (state === "error") {
    return (
      <main className="page">
        <p className="error">
          No pudimos cargar tu turno. Probá de nuevo en un rato.
        </p>
      </main>
    );
  }

  if (state === "not-found" || !booking) {
    return (
      <main className="page">
        <div className="confirmation-hero">
          <h1>No encontramos este turno</h1>
          <p>Revisá que el link esté completo.</p>
        </div>
        <div className="actions">
          <Link className="button" to="/reservar">
            Sacar un turno
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="confirmation-hero">
        {booking.status === "confirmed" && (
          <span className="success-badge">
            <CheckIcon />
          </span>
        )}
        <h1>Tu turno</h1>
      </div>

      <div className="card summary-card">
        <p className="summary">
          {treatmentLabel(booking.treatmentName, booking.includesLaminado)} ·{" "}
          {formatTurno(booking.startsAt)}
        </p>

        {justCancelled && <p>Tu turno fue cancelado.</p>}

        {booking.status === "cancelled" && !justCancelled && (
          <p>Este turno está cancelado.</p>
        )}

        {booking.status === "confirmed" && !booking.canCancel && (
          <p className="note">
            Ya no se puede cancelar desde acá: escribile a Andrea por WhatsApp.
          </p>
        )}
      </div>

      {booking.status === "cancelled" && (
        <div className="actions">
          <Link className="button" to="/reservar">
            Sacar otro turno
          </Link>
        </div>
      )}

      {booking.status === "confirmed" && booking.canCancel && !confirming && (
        <div className="actions">
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setConfirming(true)}
          >
            Cancelar turno
          </button>
        </div>
      )}

      {confirming && (
        <div className="card confirm">
          <p>¿Seguro que querés cancelarlo?</p>
          <button
            className="button button-danger"
            type="button"
            onClick={handleCancel}
            disabled={cancelling}
          >
            Sí, cancelar
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setConfirming(false)}
            disabled={cancelling}
          >
            No, mantener
          </button>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </main>
  );
}
