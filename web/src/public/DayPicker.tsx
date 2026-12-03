import { bookableDays, formatDay, todayAr } from "../lib/dates";

type Props = {
  openWeekdays: number[];
  minDaysAhead: number;
  bookingHorizonDays: number;
  selected: string | null;
  onSelect: (day: string) => void;
  today?: string;
};

export default function DayPicker({
  openWeekdays,
  minDaysAhead,
  bookingHorizonDays,
  selected,
  onSelect,
  today = todayAr(),
}: Props) {
  const days = bookableDays(
    today,
    minDaysAhead,
    bookingHorizonDays,
    openWeekdays,
  );

  return (
    <section>
      <h2>Elegí el día</h2>
      <div className="chips">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            className="chip"
            aria-pressed={day === selected}
            onClick={() => onSelect(day)}
          >
            {formatDay(day)}
          </button>
        ))}
      </div>
    </section>
  );
}
