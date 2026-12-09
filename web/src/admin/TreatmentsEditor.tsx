import { useState } from "react";
import {
  type AdminTreatment,
  type TreatmentPatch,
  updateTreatment,
} from "./api";
import { formatDuration } from "../lib/treatments";

function TreatmentRow({
  treatment,
  onChanged,
}: {
  treatment: AdminTreatment;
  onChanged: () => void;
}) {
  const [duration, setDuration] = useState(String(treatment.durationMin));
  const [price, setPrice] = useState(
    treatment.priceArs === null ? "" : String(treatment.priceArs),
  );
  const [active, setActive] = useState(treatment.active);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const initialPrice =
    treatment.priceArs === null ? "" : String(treatment.priceArs);
  const dirty =
    duration !== String(treatment.durationMin) ||
    price !== initialPrice ||
    active !== treatment.active;

  const save = async () => {
    const durationMin = Number(duration);
    if (!Number.isInteger(durationMin) || durationMin <= 0) {
      setError("Ingresá minutos válidos.");
      return;
    }
    const priceArs = price.trim() === "" ? null : Number(price);
    if (priceArs !== null && (!Number.isInteger(priceArs) || priceArs < 0)) {
      setError("Ingresá un precio válido o dejalo vacío.");
      return;
    }

    const patch: TreatmentPatch = {};
    if (durationMin !== treatment.durationMin) patch.durationMin = durationMin;
    if (priceArs !== treatment.priceArs) patch.priceArs = priceArs;
    if (active !== treatment.active) patch.active = active;

    setSaving(true);
    setError(null);
    try {
      await updateTreatment(treatment.id, patch);
      onChanged();
    } catch {
      setError("No se pudo guardar. Probá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const summary = [
    formatDuration(treatment.durationMin),
    !treatment.active && "No disponible",
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <details className="collapsible">
      <summary>
        <span className="collapsible-title">{treatment.name}</span>
        <span className="collapsible-meta">{summary}</span>
      </summary>
      <fieldset className="treatment-row" aria-label={treatment.name}>
        <label>
          Duración (minutos)
          <input
            type="number"
            inputMode="numeric"
            min={5}
            step={5}
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
          />
        </label>
        <label>
          Precio (opcional)
          <input
            type="number"
            inputMode="numeric"
            min={0}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
          />
          <span>Disponible para reservar</span>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button button-secondary"
          type="button"
          onClick={save}
          disabled={!dirty || saving}
        >
          {saving ? "Guardando…" : "Guardar"}
        </button>
      </fieldset>
    </details>
  );
}

export default function TreatmentsEditor({
  treatments,
  onChanged,
}: {
  treatments: AdminTreatment[];
  onChanged: () => void;
}) {
  return (
    <section className="card">
      <h2>Tratamientos</h2>
      <p className="note">
        Los cambios de duración se aplican a los turnos nuevos; los ya
        reservados no se modifican.
      </p>
      {treatments.map((t) => (
        <TreatmentRow
          key={`${t.id}-${t.durationMin}-${t.priceArs}-${t.active}`}
          treatment={t}
          onChanged={onChanged}
        />
      ))}
    </section>
  );
}
