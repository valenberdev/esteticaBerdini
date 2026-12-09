import { Link } from "react-router";
import { formatTime } from "../lib/dates";
import { treatmentLabel } from "../lib/treatments";
import type { Block } from "../types";
import type { AgendaItem } from "./api";

type Entry = { start: string; block?: Block; item?: AgendaItem };

const isFullDay = (block: Block) =>
  formatTime(block.startsAt) === "00:00" &&
  formatTime(block.endsAt) === "00:00";

export default function DayView({
  items,
  blocks,
}: {
  items: AgendaItem[];
  blocks: Block[];
}) {
  if (items.length === 0 && blocks.length === 0)
    return <p className="note">Sin turnos</p>;

  const entries: Entry[] = [
    ...blocks.map((block) => ({ start: block.startsAt, block })),
    ...items.map((item) => ({ start: item.startsAt, item })),
  ].sort((a, b) => a.start.localeCompare(b.start));

  return (
    <ul className="agenda-list">
      {entries.map(({ block, item }) =>
        block ? (
          <li key={`block-${block.id}`} className="agenda-block">
            {isFullDay(block)
              ? "Bloqueado todo el día"
              : `Bloqueado ${formatTime(block.startsAt)}–${formatTime(block.endsAt)}`}
            {block.reason && ` · ${block.reason}`}
          </li>
        ) : (
          item && (
            <li key={item.id}>
              <Link
                className={
                  item.createdBy === "admin"
                    ? "agenda-item agenda-item-admin"
                    : "agenda-item agenda-item-client"
                }
                to={`/admin/turno/${item.id}`}
              >
                <span className="agenda-time">
                  {formatTime(item.startsAt)}–{formatTime(item.endsAt)}
                </span>
                <span>
                  {item.firstName} {item.lastName}
                </span>
                <small>
                  {treatmentLabel(item.treatmentName, item.includesLaminado)}
                </small>
              </Link>
            </li>
          )
        ),
      )}
    </ul>
  );
}
