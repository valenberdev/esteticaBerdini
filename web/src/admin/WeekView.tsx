import { Link } from "react-router";
import { formatDay, formatTime, todayAr } from "../lib/dates";
import type { Block } from "../types";
import { blockLabel, blocksOnDay } from "./agenda";
import type { AgendaItem } from "./api";

type Props = {
  days: string[];
  groups: Record<string, AgendaItem[]>;
  blocks?: Block[];
  onSelectDay: (day: string) => void;
};

type Entry = { start: string; block?: Block; item?: AgendaItem };

export default function WeekView({
  days,
  groups,
  blocks = [],
  onSelectDay,
}: Props) {
  const today = todayAr();

  return (
    <div className="week">
      {days.map((day) => {
        const entries: Entry[] = [
          ...blocksOnDay(blocks, day).map((block) => ({
            start: block.startsAt,
            block,
          })),
          ...(groups[day] ?? []).map((item) => ({
            start: item.startsAt,
            item,
          })),
        ].sort((a, b) => a.start.localeCompare(b.start));
        const classes = [
          "week-day",
          day === today && "week-day-today",
          entries.length === 0 && "week-day-empty",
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
            {entries.length === 0 ? (
              <p className="note">—</p>
            ) : (
              <ul className="week-list">
                {entries.map(({ block, item }) =>
                  block ? (
                    <li key={`block-${block.id}`} className="week-block">
                      {blockLabel(block, day)}
                    </li>
                  ) : (
                    item && (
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
                    )
                  ),
                )}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
