import { useState } from "react";
import {
  formatMonth,
  monthGrid,
  shiftMonth,
  weekdayLabels,
} from "../lib/calendar";
import { bookableDays, formatDay, todayAr } from "../lib/dates";
import { ChevronLeftIcon, ChevronRightIcon } from "../Icons";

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
  const bookable = new Set(days);
  const firstMonth = (days[0] ?? today).slice(0, 7);
  const lastMonth = (days.at(-1) ?? today).slice(0, 7);
  const [month, setMonth] = useState(
    (selected ?? days[0] ?? today).slice(0, 7),
  );
  const grid = monthGrid(Number(month.slice(0, 4)), Number(month.slice(5, 7)));

  if (days.length === 0) {
    return (
      <section>
        <h2>Elegí el día</h2>
        <p>No hay días disponibles por ahora.</p>
      </section>
    );
  }

  return (
    <section className="day-picker">
      <h2>Elegí el día</h2>
      <div className="calendar-nav">
        <button
          type="button"
          className="calendar-arrow"
          aria-label="Mes anterior"
          disabled={month <= firstMonth}
          onClick={() => setMonth(shiftMonth(month, -1))}
        >
          <ChevronLeftIcon />
        </button>
        <span className="calendar-title">{formatMonth(month)}</span>
        <button
          type="button"
          className="calendar-arrow"
          aria-label="Mes siguiente"
          disabled={month >= lastMonth}
          onClick={() => setMonth(shiftMonth(month, 1))}
        >
          <ChevronRightIcon />
        </button>
      </div>
      <table className="calendar">
        <thead>
          <tr>
            {weekdayLabels.map((label, i) => (
              <th key={i}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((week) => (
            <tr key={week[0]}>
              {week.map((day) => (
                <td key={day}>
                  {day.startsWith(month) && (
                    <button
                      type="button"
                      className="calendar-day"
                      aria-label={formatDay(day)}
                      aria-pressed={day === selected}
                      disabled={!bookable.has(day)}
                      onClick={() => onSelect(day)}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
