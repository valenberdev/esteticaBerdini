import { formatDay } from "../lib/dates";

type Props = {
  grid: string[][];
  month: string;
  counts: Record<string, number>;
  onSelectDay: (day: string) => void;
};

const weekdayLabels = ["L", "M", "M", "J", "V", "S", "D"];

export default function MonthView({ grid, month, counts, onSelectDay }: Props) {
  return (
    <table className="month">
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
            {week.map((day) => {
              const count = counts[day] ?? 0;
              const label =
                count > 0
                  ? `${formatDay(day)}, ${count} ${count === 1 ? "turno" : "turnos"}`
                  : formatDay(day);
              return (
                <td key={day}>
                  <button
                    type="button"
                    className={
                      day.startsWith(month) ? "month-day" : "month-day outside"
                    }
                    aria-label={label}
                    onClick={() => onSelectDay(day)}
                  >
                    {Number(day.slice(8))}
                    {count > 0 && <span className="badge">{count}</span>}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
