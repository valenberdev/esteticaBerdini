import {
  bookingDuration,
  formatDuration,
  formatPrice,
  LAMINADO_SLUG,
} from "../lib/treatments";
import { CheckIcon } from "../Icons";
import type { Treatment } from "../types";

const TONES = ["rose", "lilac", "rose-light"];

type Selection = { treatmentId: number | null; withLaminado: boolean };

type Props = {
  treatments: Treatment[];
  comboDurationMin: number;
  showPrices: boolean;
  selectedId: number | null;
  withLaminado: boolean;
  onChange: (selection: Selection) => void;
};

export default function TreatmentPicker({
  treatments,
  comboDurationMin,
  showPrices,
  selectedId,
  withLaminado,
  onChange,
}: Props) {
  const selected = treatments.find((t) => t.id === selectedId) ?? null;
  const laminadoAvailable = treatments.some((t) => t.slug === LAMINADO_SLUG);
  const canAddLaminado =
    selected !== null && selected.slug !== LAMINADO_SLUG && laminadoAvailable;

  return (
    <fieldset className="options treatment-list">
      <legend>Elegí tu tratamiento</legend>
      {treatments.map((t, index) => (
        <label
          key={t.id}
          className={`treatment-card treatment-card-${TONES[index % TONES.length]}`}
        >
          <input
            className="sr-only"
            type="radio"
            name="treatment"
            checked={t.id === selectedId}
            onChange={() =>
              onChange({ treatmentId: t.id, withLaminado: false })
            }
          />
          <span className="treatment-card-body">
            <strong>{t.name}</strong>
            {t.description && <small>{t.description}</small>}
            <small className="treatment-card-meta">
              {formatDuration(t.durationMin)}
              {showPrices &&
                t.priceArs !== null &&
                ` · ${formatPrice(t.priceArs)}`}
            </small>
          </span>
          <span className="treatment-card-check">
            <CheckIcon />
          </span>
        </label>
      ))}
      {canAddLaminado && (
        <label className="treatment-extra">
          <input
            type="checkbox"
            checked={withLaminado}
            onChange={(e) =>
              onChange({
                treatmentId: selected.id,
                withLaminado: e.target.checked,
              })
            }
          />
          <span>Sumar laminado de cejas</span>
        </label>
      )}
      {selected && (
        <p className="summary">
          Duración:{" "}
          {formatDuration(
            bookingDuration(
              selected.durationMin,
              withLaminado,
              comboDurationMin,
            ),
          )}
        </p>
      )}
    </fieldset>
  );
}
