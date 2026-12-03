import {
  bookingDuration,
  formatDuration,
  formatPrice,
} from "../lib/treatments";
import type { Treatment } from "../types";

const LAMINADO_SLUG = "laminado-cejas";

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
    <fieldset className="options">
      <legend>Elegí tu tratamiento</legend>
      {treatments.map((t) => (
        <label key={t.id} className="option">
          <input
            type="radio"
            name="treatment"
            checked={t.id === selectedId}
            onChange={() =>
              onChange({ treatmentId: t.id, withLaminado: false })
            }
          />
          <span>
            <strong>{t.name}</strong>
            {t.description && <small>{t.description}</small>}
            <small>
              {formatDuration(t.durationMin)}
              {showPrices &&
                t.priceArs !== null &&
                ` · ${formatPrice(t.priceArs)}`}
            </small>
          </span>
        </label>
      ))}
      {canAddLaminado && (
        <label className="option option-extra">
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
