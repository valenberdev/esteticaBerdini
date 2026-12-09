import { type FormEvent, useState } from "react";
import type { Settings } from "../types";
import { updateSettings } from "./api";

type NumericKey = Exclude<keyof Settings, "showPrices" | "slotStepMin">;

const fields: { key: NumericKey; label: string; min: number }[] = [
  { key: "bufferMin", label: "Minutos entre turnos", min: 0 },
  {
    key: "comboDurationMin",
    label: "Duración de un tratamiento con laminado (minutos)",
    min: 5,
  },
  { key: "maxActivePerPhone", label: "Turnos futuros por teléfono", min: 1 },
  {
    key: "cancelLimitHours",
    label: "La clienta puede cancelar hasta (horas antes)",
    min: 0,
  },
  {
    key: "minDaysAhead",
    label: "Reservas desde (días de anticipación)",
    min: 0,
  },
  {
    key: "bookingHorizonDays",
    label: "Reservas hasta (días hacia adelante)",
    min: 1,
  },
  {
    key: "reminderHoursBefore",
    label: "Recordatorio (horas antes del turno)",
    min: 1,
  },
];

type Props = { settings: Settings; onSaved: (settings: Settings) => void };

export default function GeneralSettingsForm({ settings, onSaved }: Props) {
  const [draft, setDraft] = useState<Record<NumericKey, string>>(
    () =>
      Object.fromEntries(
        fields.map((f) => [f.key, String(settings[f.key])]),
      ) as Record<NumericKey, string>,
  );
  const [showPrices, setShowPrices] = useState(settings.showPrices);
  const [message, setMessage] = useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = {} as Record<NumericKey, number>;
    for (const field of fields) {
      const value = draft[field.key].trim();
      const number = Number(value);
      if (value === "" || !Number.isInteger(number) || number < field.min) {
        setMessage({ text: "Ingresá números enteros válidos.", error: true });
        return;
      }
      parsed[field.key] = number;
    }
    if (parsed.bookingHorizonDays < parsed.minDaysAhead) {
      setMessage({
        text: "El máximo de días tiene que ser mayor o igual al mínimo.",
        error: true,
      });
      return;
    }

    const patch: Partial<Settings> = {};
    for (const field of fields) {
      if (parsed[field.key] !== settings[field.key])
        patch[field.key] = parsed[field.key];
    }
    if (showPrices !== settings.showPrices) patch.showPrices = showPrices;
    if (Object.keys(patch).length === 0) {
      setMessage({ text: "No hay cambios para guardar.", error: false });
      return;
    }

    setSaving(true);
    try {
      await updateSettings(patch);
      onSaved({ ...settings, ...patch });
      setMessage({ text: "Guardado.", error: false });
    } catch {
      setMessage({ text: "No se pudo guardar. Probá de nuevo.", error: true });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form card" onSubmit={handleSubmit} noValidate>
      <h2>Reservas y avisos</h2>
      {fields.map((field) => (
        <label key={field.key}>
          {field.label}
          <input
            type="number"
            inputMode="numeric"
            min={field.min}
            value={draft[field.key]}
            onChange={(e) => {
              setDraft({ ...draft, [field.key]: e.target.value });
              setMessage(null);
            }}
          />
        </label>
      ))}
      <label className="check-row">
        <input
          type="checkbox"
          checked={showPrices}
          onChange={(e) => {
            setShowPrices(e.target.checked);
            setMessage(null);
          }}
        />
        <span>Mostrar precios a las clientas</span>
      </label>
      {message && (
        <p
          className={message.error ? "error" : "note"}
          role={message.error ? "alert" : undefined}
        >
          {message.text}
        </p>
      )}
      <button className="button" type="submit" disabled={saving}>
        {saving ? "Guardando…" : "Guardar configuración"}
      </button>
    </form>
  );
}
