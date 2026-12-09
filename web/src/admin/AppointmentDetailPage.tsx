import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { formatTime, formatTurno, toArDate } from "../lib/dates";
import { treatmentLabel } from "../lib/treatments";
import type { MessageKind } from "../lib/whatsapp";
import type { Settings, Treatment } from "../types";
import {
  type AgendaItem,
  cancelAppointment,
  getAppointment,
  getSettings,
  listTreatments,
} from "./api";
import AppointmentForm from "./AppointmentForm";
import { adminErrorMessage } from "./errors";
import WhatsAppPreview from "./WhatsAppPreview";

type Mode = "view" | "edit" | "confirm-cancel";

export default function AppointmentDetailPage() {
  const { id = "" } = useParams();
  const location = useLocation();
  const initialMessage =
    (location.state as { whatsapp?: MessageKind } | null)?.whatsapp ?? null;

  const [appointment, setAppointment] = useState<AgendaItem | null>(null);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [state, setState] = useState<
    "loading" | "ready" | "not-found" | "error"
  >("loading");
  const [mode, setMode] = useState<Mode>("view");
  const [message, setMessage] = useState<MessageKind | null>(initialMessage);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([getAppointment(id), listTreatments(), getSettings()])
      .then(([found, list, config]) => {
        setAppointment(found);
        setTreatments(list);
        setSettings(config);
        setState(found ? "ready" : "not-found");
      })
      .catch(() => setState("error"));
  }, [id]);

  const handleCancel = async () => {
    if (!appointment) return;
    setError(null);
    try {
      const updated = await cancelAppointment(appointment.id);
      setAppointment(updated);
      setMode("view");
      setMessage("cancelacion");
    } catch (caught) {
      setError(adminErrorMessage(caught as { code?: string; message: string }));
    }
  };

  if (state === "loading") return <p>Cargando…</p>;
  if (state === "error")
    return <p className="error">No pudimos cargar el turno.</p>;
  if (state === "not-found" || !appointment || !settings) {
    return (
      <>
        <p>No encontramos este turno.</p>
        <Link className="button button-secondary" to="/admin">
          Volver a la agenda
        </Link>
      </>
    );
  }

  const cancelled = appointment.status === "cancelled";

  return (
    <>
      <Link
        className="back-link"
        to={`/admin?vista=semana&fecha=${toArDate(appointment.startsAt)}`}
      >
        ← Agenda
      </Link>
      <h1>
        {appointment.firstName} {appointment.lastName}
      </h1>
      <div className="card detail-card">
        <p className="summary">
          {treatmentLabel(
            appointment.treatmentName,
            appointment.includesLaminado,
          )}
        </p>
        <p>
          {formatTurno(appointment.startsAt)} a {formatTime(appointment.endsAt)}
        </p>
        {appointment.phoneE164 && (
          <p>
            <a href={`tel:${appointment.phoneE164}`}>
              {appointment.phoneE164}
            </a>
          </p>
        )}
        <p
          className={
            appointment.createdBy === "client"
              ? "origin-tag origin-tag-client"
              : "origin-tag origin-tag-admin"
          }
        >
          {appointment.createdBy === "client"
            ? "Reservado por la clienta"
            : "Cargado por vos"}
        </p>
        {cancelled && <p className="warning">Turno cancelado</p>}
      </div>

      {message && (
        <WhatsAppPreview
          kind={message}
          appointment={appointment}
          onClose={() => setMessage(null)}
        />
      )}

      {!cancelled && mode === "view" && !message && (
        <div className="actions">
          <button
            className="button"
            type="button"
            onClick={() => setMessage("recordatorio")}
          >
            Recordar por WhatsApp
          </button>
          {appointment.createdBy === "client" && (
            <button
              className="button button-secondary"
              type="button"
              onClick={() => setMessage("confirmacion")}
            >
              Confirmar por WhatsApp
            </button>
          )}
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setMode("edit")}
          >
            Mover o cambiar duración
          </button>
          <button
            className="button button-danger"
            type="button"
            onClick={() => setMode("confirm-cancel")}
          >
            Cancelar turno
          </button>
        </div>
      )}

      {mode === "confirm-cancel" && (
        <div className="card confirm">
          <p>¿Seguro que querés cancelar este turno?</p>
          <button
            className="button button-danger"
            type="button"
            onClick={handleCancel}
          >
            Sí, cancelar
          </button>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => setMode("view")}
          >
            No
          </button>
        </div>
      )}

      {mode === "edit" && (
        <AppointmentForm
          treatments={treatments}
          settings={settings}
          appointment={appointment}
          onSaved={(updated) => {
            setAppointment(updated);
            setMode("view");
            setMessage("reprogramacion");
          }}
          onCancel={() => setMode("view")}
        />
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
