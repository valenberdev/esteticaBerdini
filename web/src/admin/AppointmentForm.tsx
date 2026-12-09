import { type FormEvent, useState } from "react";
import {
  endsAtFrom,
  formatTime,
  localToIso,
  toArDate,
  todayAr,
} from "../lib/dates";
import { normalizeArPhone } from "../lib/phone";
import {
  bookingDuration,
  LAMINADO_SLUG,
  treatmentLabel,
} from "../lib/treatments";
import type { Settings, Treatment } from "../types";
import {
  type AgendaItem,
  createAppointment,
  isWithinBusinessHours,
  updateAppointment,
} from "./api";
import { adminErrorMessage } from "./errors";

type Props = {
  treatments: Treatment[];
  settings: Settings;
  appointment?: AgendaItem;
  onSaved: (appointment: AgendaItem) => void;
  onCancel: () => void;
};

const minutesBetween = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 60_000);

export default function AppointmentForm({
  treatments,
  settings,
  appointment,
  onSaved,
  onCancel,
}: Props) {
  const editing = appointment !== undefined;
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [treatmentId, setTreatmentId] = useState<number | null>(null);
  const [withLaminado, setWithLaminado] = useState(false);
  const [date, setDate] = useState(
    editing ? toArDate(appointment.startsAt) : todayAr(),
  );
  const [time, setTime] = useState(
    editing ? formatTime(appointment.startsAt) : "09:00",
  );
  const [duration, setDuration] = useState(
    editing ? minutesBetween(appointment.startsAt, appointment.endsAt) : 60,
  );
  const [outsideHours, setOutsideHours] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const treatment = treatments.find((t) => t.id === treatmentId) ?? null;
  const canAddLaminado = treatment !== null && treatment.slug !== LAMINADO_SLUG;

  const resetWarning = () => setOutsideHours(false);

  const chooseTreatment = (id: number) => {
    const next = treatments.find((t) => t.id === id);
    setTreatmentId(id);
    setWithLaminado(false);
    if (next) setDuration(next.durationMin);
    resetWarning();
  };

  const toggleLaminado = (checked: boolean) => {
    setWithLaminado(checked);
    if (treatment)
      setDuration(
        bookingDuration(
          treatment.durationMin,
          checked,
          settings.comboDurationMin,
        ),
      );
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!editing) {
      if (!firstName.trim() || !lastName.trim())
        return setError("Completá nombre y apellido.");
      if (!treatment) return setError("Elegí un tratamiento.");
    }
    if (!date || !time || duration <= 0)
      return setError("Completá fecha, hora y duración.");

    const phoneE164 = phone.trim() ? normalizeArPhone(phone) : null;
    if (phone.trim() && !phoneE164) return setError("Revisá el teléfono.");

    const startsAt = localToIso(date, time);
    setSaving(true);
    try {
      if (!outsideHours) {
        const inside = await isWithinBusinessHours(
          startsAt,
          endsAtFrom(startsAt, duration),
        );
        if (!inside) {
          setOutsideHours(true);
          return;
        }
      }
      const result = editing
        ? await updateAppointment(appointment.id, startsAt, duration)
        : await createAppointment({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phoneE164,
            treatmentId: treatment!.id,
            includesLaminado: withLaminado,
            startsAt,
            durationMin: duration,
            bufferMin: settings.bufferMin,
          });
      onSaved(result);
    } catch (caught) {
      setError(adminErrorMessage(caught as { code?: string; message: string }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      {editing ? (
        <p className="summary">
          {appointment.firstName} {appointment.lastName} ·{" "}
          {treatmentLabel(
            appointment.treatmentName,
            appointment.includesLaminado,
          )}
        </p>
      ) : (
        <>
          <label>
            Nombre
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              maxLength={60}
            />
          </label>
          <label>
            Apellido
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              maxLength={60}
            />
          </label>
          <label>
            Celular (opcional)
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type="tel"
              inputMode="tel"
            />
          </label>
          <label>
            Tratamiento
            <select
              value={treatmentId ?? ""}
              onChange={(e) => chooseTreatment(Number(e.target.value))}
            >
              <option value="" disabled>
                Elegí uno
              </option>
              {treatments.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          {canAddLaminado && (
            <label className="treatment-extra">
              <input
                type="checkbox"
                checked={withLaminado}
                onChange={(e) => toggleLaminado(e.target.checked)}
              />
              <span>Sumar laminado de cejas</span>
            </label>
          )}
        </>
      )}
      <label>
        Fecha
        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            resetWarning();
          }}
        />
      </label>
      <label>
        Hora
        <input
          type="time"
          step={300}
          value={time}
          onChange={(e) => {
            setTime(e.target.value);
            resetWarning();
          }}
        />
      </label>
      <label>
        Duración (minutos)
        <input
          type="number"
          min={5}
          step={5}
          value={duration}
          onChange={(e) => {
            setDuration(Number(e.target.value));
            resetWarning();
          }}
        />
      </label>
      {outsideHours && (
        <p className="warning">
          Este horario está fuera de tu horario de atención.
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="button" type="submit" disabled={saving}>
        {saving ? "Guardando…" : outsideHours ? "Guardar igual" : "Guardar"}
      </button>
      <button
        className="button button-secondary"
        type="button"
        onClick={onCancel}
        disabled={saving}
      >
        Volver
      </button>
    </form>
  );
}
