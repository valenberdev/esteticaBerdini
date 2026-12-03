import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  addDays,
  formatDay,
  isoWeekday,
  startOfDayIso,
  todayAr,
} from "../lib/dates";
import type { Block } from "../types";
import {
  type AgendaView,
  focusDate,
  groupByDay,
  monthGrid,
  weekDays,
} from "./agenda";
import {
  type AgendaItem,
  listAppointments,
  listBlocks,
  listWeeklyHours,
} from "./api";
import DayView from "./DayView";
import MonthView from "./MonthView";
import NotificationsCard from "./NotificationsCard";
import WeekView from "./WeekView";

const views: { id: AgendaView; label: string }[] = [
  { id: "dia", label: "Día" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mes" },
];

const isView = (value: string | null): value is AgendaView =>
  views.some((v) => v.id === value);
const isDate = (value: string | null): value is string =>
  value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value);

const shiftMonth = (date: string, delta: number): string => {
  const [year, month] = date.split("-").map(Number);
  const total = year * 12 + (month - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}-01`;
};

const monthTitle = (date: string): string =>
  new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date.slice(0, 7)}-01T00:00:00Z`));

export default function AgendaPage() {
  const [params, setParams] = useSearchParams();
  const view: AgendaView = isView(params.get("vista"))
    ? (params.get("vista") as AgendaView)
    : "semana";
  const date = isDate(params.get("fecha"))
    ? (params.get("fecha") as string)
    : todayAr();

  const [openWeekdays, setOpenWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [error, setError] = useState<string | null>(null);

  const go = (nextView: AgendaView, nextDate: string) =>
    setParams({ vista: nextView, fecha: nextDate }, { replace: true });

  const monday = addDays(date, 1 - isoWeekday(date));
  const grid = monthGrid(Number(date.slice(0, 4)), Number(date.slice(5, 7)));

  const range =
    view === "dia"
      ? { from: startOfDayIso(date), to: startOfDayIso(addDays(date, 1)) }
      : view === "semana"
        ? { from: startOfDayIso(monday), to: startOfDayIso(addDays(monday, 7)) }
        : {
            from: startOfDayIso(grid[0][0]),
            to: startOfDayIso(addDays(grid.at(-1)!.at(-1)!, 1)),
          };

  useEffect(() => {
    listWeeklyHours()
      .then((hours) =>
        setOpenWeekdays([...new Set(hours.map((h) => h.weekday))]),
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      listAppointments(range.from, range.to),
      listBlocks(range.from, range.to),
    ])
      .then(([nextItems, nextBlocks]) => {
        if (cancelled) return;
        setItems(nextItems);
        setBlocks(nextBlocks);
        setError(null);
      })
      .catch(() => {
        if (!cancelled) setError("No pudimos cargar la agenda.");
      });
    return () => {
      cancelled = true;
    };
  }, [range.from, range.to]);

  const changeView = (next: AgendaView) =>
    go(next, focusDate(view, next, date, todayAr(), openWeekdays));

  const shift = (delta: number) =>
    go(
      view,
      view === "dia"
        ? addDays(date, delta)
        : view === "semana"
          ? addDays(date, 7 * delta)
          : shiftMonth(date, delta),
    );

  const openDay = (day: string) => go("dia", day);

  const groups = groupByDay(items);
  const counts = Object.fromEntries(
    Object.entries(groups).map(([day, list]) => [day, list.length]),
  );
  const title =
    view === "dia"
      ? formatDay(date)
      : view === "semana"
        ? `Semana del ${formatDay(monday)}`
        : monthTitle(date);

  return (
    <>
      <div className="agenda-toolbar">
        {views.map((v) => (
          <button
            key={v.id}
            type="button"
            className="chip"
            aria-pressed={view === v.id}
            onClick={() => changeView(v.id)}
          >
            {v.label}
          </button>
        ))}
      </div>
      <div className="agenda-nav">
        <button
          type="button"
          className="link-button"
          aria-label="Anterior"
          onClick={() => shift(-1)}
        >
          ‹
        </button>
        <h1>{title}</h1>
        <button
          type="button"
          className="link-button"
          aria-label="Siguiente"
          onClick={() => shift(1)}
        >
          ›
        </button>
      </div>
      <button
        type="button"
        className="link-button"
        onClick={() => go(view, todayAr())}
      >
        Hoy
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {view === "dia" && <DayView items={items} blocks={blocks} />}
      {view === "semana" && (
        <WeekView
          days={weekDays(date, openWeekdays)}
          groups={groups}
          onSelectDay={openDay}
        />
      )}
      {view === "mes" && (
        <MonthView
          grid={grid}
          month={date.slice(0, 7)}
          counts={counts}
          onSelectDay={openDay}
        />
      )}
      <Link className="button fab" to="/admin/turno/nuevo">
        Nuevo turno
      </Link>
      <NotificationsCard />
    </>
  );
}
