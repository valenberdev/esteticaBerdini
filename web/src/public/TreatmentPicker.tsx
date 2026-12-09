import { CheckIcon } from "../Icons";
import { formatDuration, formatPrice } from "../lib/treatments";
import type { Treatment } from "../types";

const TONES = ["rose", "lilac", "rose-light"];

type Props = {
  treatments: Treatment[];
  showPrices: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
};

export default function TreatmentPicker({
  treatments,
  showPrices,
  selectedId,
  onSelect,
}: Props) {
  return (
    <section className="treatment-list">
      <h2>Elegí tu tratamiento</h2>
      {treatments.map((t, index) => (
        <button
          key={t.id}
          type="button"
          className={`treatment-card treatment-card-${TONES[index % TONES.length]}`}
          aria-pressed={t.id === selectedId}
          onClick={() => onSelect(t.id)}
        >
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
          <span className="treatment-card-check" aria-hidden="true">
            <CheckIcon />
          </span>
        </button>
      ))}
    </section>
  );
}
