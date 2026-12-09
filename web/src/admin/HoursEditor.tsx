import { useState } from "react";
import type { WeeklyHour } from "../types";
import { replaceWeeklyHours } from "./api";
import { adminErrorMessage } from "./errors";

const dayNames = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];

type Range = { start: string; end: string };

const toSchedule = (hours: WeeklyHour[]): Record<number, Range[]> => {
  const schedule: Record<number, Range[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
  };
  for (const h of hours)
    schedule[h.weekday].push({
      start: h.startTime.slice(0, 5),
      end: h.endTime.slice(0, 5),
    });
  return schedule;
};

const validate = (schedule: Record<number, Range[]>): string | null => {
  for (let weekday = 1; weekday <= 7; weekday++) {
    const ranges = [...schedule[weekday]].sort((a, b) =>
      a.start.localeCompare(b.start),
    );
    if (ranges.some((r) => !r.start || !r.end || r.end <= r.start)) {
      return "Cada franja tiene que terminar después de empezar.";
    }
    if (ranges.some((r, i) => i > 0 && r.start < ranges[i - 1].end)) {
      return `Hay franjas superpuestas el ${dayNames[weekday - 1].toLowerCase()}.`;
    }
  }
  return null;
};

export default function HoursEditor({
  hours,
  onSaved,
}: {
  hours: WeeklyHour[];
  onSaved: () => void;
}) {
  const [schedule, setSchedule] = useState(() => toSchedule(hours));
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const update = (weekday: number, ranges: Range[]) => {
    setSchedule({ ...schedule, [weekday]: ranges });
    setMessage(null);
  };

  const save = async () => {
    const problem = validate(schedule);
    if (problem) {
      setMessage({ text: problem, error: true });
      return;
    }
    const rows: WeeklyHour[] = Object.entries(schedule).flatMap(
      ([weekday, ranges]) =>
        [...ranges]
          .sort((a, b) => a.start.localeCompare(b.start))
          .map((r) => ({
            weekday: Number(weekday),
            startTime: r.start,
            endTime: r.end,
          })),
    );
    setSaving(true);
    try {
      await replaceWeeklyHours(rows);
      setMessage({ text: "Horario guardado.", error: false });
      onSaved();
    } catch (caught) {
      setMessage({
        text: adminErrorMessage(caught as { code?: string; message: string }),
        error: true,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <h2>Horario de atención</h2>
      <p className="note">
        Los cambios afectan los turnos que se reserven desde ahora; los ya
        reservados no se mueven.
      </p>
      {dayNames.map((name, index) => {
        const weekday = index + 1;
        const ranges = schedule[weekday];
        const summary =
          ranges.length === 0
            ? "Cerrado"
            : [...ranges]
                .sort((a, b) => a.start.localeCompare(b.start))
                .map((r) => `${r.start}–${r.end}`)
                .join(", ");
        return (
          <details key={weekday} className="collapsible">
            <summary>
              <span className="collapsible-title">{name}</span>
              <span className="collapsible-meta">{summary}</span>
            </summary>
            <fieldset className="hours-day" aria-label={name}>
              {ranges.length === 0 && <p className="note">Cerrado</p>}
              {ranges.map((range, i) => (
                <div key={i} className="hours-range">
                  <label>
                    Desde
                    <input
                      type="time"
                      step={300}
                      value={range.start}
                      onChange={(e) =>
                        update(
                          weekday,
                          ranges.map((r, j) =>
                            j === i ? { ...r, start: e.target.value } : r,
                          ),
                        )
                      }
                    />
                  </label>
                  <label>
                    Hasta
                    <input
                      type="time"
                      step={300}
                      value={range.end}
                      onChange={(e) =>
                        update(
                          weekday,
                          ranges.map((r, j) =>
                            j === i ? { ...r, end: e.target.value } : r,
                          ),
                        )
                      }
                    />
                  </label>
                  <button
                    type="button"
                    className="link-button link-danger"
                    onClick={() =>
                      update(
                        weekday,
                        ranges.filter((_, j) => j !== i),
                      )
                    }
                  >
                    Quitar
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="link-button add-range"
                onClick={() =>
                  update(weekday, [...ranges, { start: "09:00", end: "12:00" }])
                }
              >
                Agregar franja
              </button>
            </fieldset>
          </details>
        );
      })}
      {message && (
        <p
          className={message.error ? "error" : "note"}
          role={message.error ? "alert" : undefined}
        >
          {message.text}
        </p>
      )}
      <button className="button" type="button" onClick={save} disabled={saving}>
        {saving ? "Guardando…" : "Guardar horario"}
      </button>
    </section>
  );
}
