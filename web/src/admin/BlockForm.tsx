import { type FormEvent, useState } from "react";
import { Link } from "react-router";
import {
  addDays,
  formatTurno,
  localToIso,
  startOfDayIso,
  todayAr,
} from "../lib/dates";
import {
  type AgendaItem,
  createBlock,
  listOverlappingAppointments,
} from "./api";
import { adminErrorMessage } from "./errors";

type Mode = "dias" | "franja";

export default function BlockForm({ onCreated }: { onCreated: () => void }) {
  const today = todayAr();
  const [mode, setMode] = useState<Mode>("dias");
  const [fromDay, setFromDay] = useState(today);
  const [toDay, setToDay] = useState(today);
  const [day, setDay] = useState(today);
  const [fromTime, setFromTime] = useState("09:00");
  const [toTime, setToTime] = useState("12:30");
  const [reason, setReason] = useState("");
  const [conflicts, setConflicts] = useState<AgendaItem[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => setConflicts(null);

  const range = (): { startsAt: string; endsAt: string } | string => {
    if (mode === "dias") {
      if (toDay < fromDay)
        return "El día final tiene que ser igual o posterior al inicial.";
      return {
        startsAt: startOfDayIso(fromDay),
        endsAt: startOfDayIso(addDays(toDay, 1)),
      };
    }
    if (toTime <= fromTime)
      return "La hora de fin tiene que ser posterior a la de inicio.";
    return {
      startsAt: localToIso(day, fromTime),
      endsAt: localToIso(day, toTime),
    };
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const result = range();
    if (typeof result === "string") {
      setError(result);
      return;
    }
    setSaving(true);
    try {
      if (conflicts === null) {
        const found = await listOverlappingAppointments(
          result.startsAt,
          result.endsAt,
        );
        if (found.length > 0) {
          setConflicts(found);
          return;
        }
      }
      await createBlock({ ...result, reason: reason.trim() });
      setConflicts(null);
      setReason("");
      onCreated();
    } catch (caught) {
      setError(adminErrorMessage(caught as { code?: string; message: string }));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      <h2>Nuevo bloqueo</h2>
      <div className="agenda-toolbar">
        <label className="option">
          <input
            type="radio"
            name="mode"
            checked={mode === "dias"}
            onChange={() => {
              setMode("dias");
              reset();
            }}
          />
          <span>Días completos</span>
        </label>
        <label className="option">
          <input
            type="radio"
            name="mode"
            checked={mode === "franja"}
            onChange={() => {
              setMode("franja");
              reset();
            }}
          />
          <span>Una franja horaria</span>
        </label>
      </div>

      {mode === "dias" ? (
        <>
          <label>
            Desde el día
            <input
              type="date"
              value={fromDay}
              onChange={(e) => {
                setFromDay(e.target.value);
                reset();
              }}
            />
          </label>
          <label>
            Hasta el día
            <input
              type="date"
              value={toDay}
              onChange={(e) => {
                setToDay(e.target.value);
                reset();
              }}
            />
          </label>
        </>
      ) : (
        <>
          <label>
            Fecha
            <input
              type="date"
              value={day}
              onChange={(e) => {
                setDay(e.target.value);
                reset();
              }}
            />
          </label>
          <label>
            Desde las
            <input
              type="time"
              step={300}
              value={fromTime}
              onChange={(e) => {
                setFromTime(e.target.value);
                reset();
              }}
            />
          </label>
          <label>
            Hasta las
            <input
              type="time"
              step={300}
              value={toTime}
              onChange={(e) => {
                setToTime(e.target.value);
                reset();
              }}
            />
          </label>
        </>
      )}

      <label>
        Motivo (opcional)
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={80}
        />
      </label>

      {conflicts && (
        <div className="warning">
          <p>
            Tenés {conflicts.length}{" "}
            {conflicts.length === 1 ? "turno" : "turnos"} en ese período. El
            bloqueo no {conflicts.length === 1 ? "lo cancela" : "los cancela"}.
          </p>
          <ul>
            {conflicts.map((item) => (
              <li key={item.id}>
                <Link to={`/admin/turno/${item.id}`}>
                  {formatTurno(item.startsAt)} · {item.firstName}{" "}
                  {item.lastName}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      <button className="button" type="submit" disabled={saving}>
        {saving ? "Guardando…" : conflicts ? "Bloquear igual" : "Bloquear"}
      </button>
    </form>
  );
}
