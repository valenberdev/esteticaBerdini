import { Link } from "react-router";
import { formatDay, formatTime } from "../lib/dates";
import type { AgendaItem } from "./api";

type Props = {
  days: string[];
  groups: Record<string, AgendaItem[]>;
  onSelectDay: (day: string) => void;
};

export default function WeekView({ days, groups, onSelectDay }: Props) {
  return (
    <div className="week">
      {days.map((day) => (
        <section key={day} className="week-day">
          <button
            type="button"
            className="link-button"
            onClick={() => onSelectDay(day)}
          >
            {formatDay(day)}
          </button>
          {(groups[day] ?? []).length === 0 ? (
            <p className="note">—</p>
          ) : (
            <ul className="week-list">
              {groups[day].map((item) => (
                <li key={item.id}>
                  <Link className="week-item" to={`/admin/turno/${item.id}`}>
                    {formatTime(item.startsAt)} {item.firstName} {item.lastName}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
