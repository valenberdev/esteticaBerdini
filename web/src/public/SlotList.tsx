import { formatTime } from "../lib/dates";
import type { Slot } from "../types";

type Props = {
  slots: Slot[];
  loading: boolean;
  selected: string | null;
  onSelect: (startsAt: string) => void;
};

export default function SlotList({
  slots,
  loading,
  selected,
  onSelect,
}: Props) {
  return (
    <section className="slot-list">
      <h2>Elegí el horario</h2>
      {loading && <p>Buscando horarios…</p>}
      {!loading && slots.length === 0 && (
        <p>No quedan horarios ese día. Probá con otro.</p>
      )}
      {!loading && slots.length > 0 && (
        <div className="slots">
          {slots.map((slot) => (
            <button
              key={slot.startsAt}
              type="button"
              className="slot"
              aria-pressed={slot.startsAt === selected}
              onClick={() => onSelect(slot.startsAt)}
            >
              {formatTime(slot.startsAt)}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
