import { Link } from "react-router";
import { formatDay, formatTime, todayAr } from "../lib/dates";
import type { AgendaItem } from "./api";

type Props = {
  days: string[];
  groups: Record<string, AgendaItem[]>;
  onSelectDay: (day: string) => void;
};

export default function WeekView({ days, groups, onSelectDay }: Props) {
  const today = todayAr();

  return (
    <div className="week">
      {days.map((day) => {
        const list = groups[day] ?? [];
        const classes = [
          "week-day",
          day === today && "week-day-today",
          list.length === 0 && "week-day-empty",
        ]
          .filter(Boolean)
          .join(" ");
        return (
          <section key={day} className={classes}>
            <button
              type="button"
              className="week-day-title"
              onClick={() => onSelectDay(day)}
            >
              {formatDay(day)}
            </button>
            {list.length === 0 ? (
              <p className="note">—</p>
            ) : (
              <ul className="week-list">
                {list.map((item) => (
                  <li key={item.id}>
                    <Link
                      className={
                        item.createdBy === "admin"
                          ? "week-item week-item-admin"
                          : "week-item week-item-client"
                      }
                      to={`/admin/turno/${item.id}`}
                    >
                      <span className="week-item-time">
                        {formatTime(item.startsAt)}
                      </span>{" "}
                      <span>
                        {item.firstName} {item.lastName}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
