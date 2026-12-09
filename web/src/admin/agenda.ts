import {
  addDays,
  isoWeekday,
  toArDate,
  formatDay,
  formatTime,
  startOfDayIso,
} from "../lib/dates";
import type { Block } from "../types";

export { monthGrid } from "../lib/calendar";

export const groupByDay = <T extends { startsAt: string }>(
  items: T[],
): Record<string, T[]> => {
  const groups: Record<string, T[]> = {};
  for (const item of items) {
    const day = toArDate(item.startsAt);
    (groups[day] ??= []).push(item);
  }
  return groups;
};

export const weekDays = (date: string, openWeekdays: number[]): string[] => {
  const monday = addDays(date, 1 - isoWeekday(date));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i)).filter((day) =>
    openWeekdays.includes(isoWeekday(day)),
  );
};

export const blocksOnDay = (blocks: Block[], day: string): Block[] => {
  const from = Date.parse(startOfDayIso(day));
  const to = Date.parse(startOfDayIso(addDays(day, 1)));
  return blocks.filter(
    (block) =>
      Date.parse(block.startsAt) < to && Date.parse(block.endsAt) > from,
  );
};

export const blockLabel = (block: Block, day: string): string => {
  const wholeDay =
    Date.parse(block.startsAt) <= Date.parse(startOfDayIso(day)) &&
    Date.parse(block.endsAt) >= Date.parse(startOfDayIso(addDays(day, 1)));
  const when = wholeDay
    ? "Bloqueado todo el día"
    : `Bloqueado ${formatTime(block.startsAt)}–${formatTime(block.endsAt)}`;
  return block.reason ? `${when} · ${block.reason}` : when;
};

export type AgendaView = "dia" | "semana" | "mes";

const firstOpenDayOfMonth = (month: string, openWeekdays: number[]): string => {
  const first = `${month}-01`;
  for (let i = 0; i < 7; i++) {
    const day = addDays(first, i);
    if (openWeekdays.includes(isoWeekday(day))) return day;
  }
  return first;
};

export const focusDate = (
  from: AgendaView,
  to: AgendaView,
  date: string,
  today: string,
  openWeekdays: number[],
): string => {
  if (from === "semana" && to === "dia") {
    const week = weekDays(date, openWeekdays);
    return week.includes(today) ? today : (week[0] ?? date);
  }
  if (from === "mes" && to !== "mes") {
    const month = date.slice(0, 7);
    return today.startsWith(month)
      ? today
      : firstOpenDayOfMonth(month, openWeekdays);
  }
  if (from === "semana" && to === "mes") {
    return weekDays(date, openWeekdays)[0] ?? date;
  }
  return date;
};

export const describeBlock = (block: Block): string => {
  const startDay = toArDate(block.startsAt);
  const endDay = toArDate(new Date(Date.parse(block.endsAt) - 1).toISOString());
  const fullDay =
    formatTime(block.startsAt) === "00:00" &&
    formatTime(block.endsAt) === "00:00";
  const when = fullDay
    ? startDay === endDay
      ? `${formatDay(startDay)} · Todo el día`
      : `${formatDay(startDay)} al ${formatDay(endDay)} · Todo el día`
    : `${formatDay(startDay)} · ${formatTime(block.startsAt)}–${formatTime(block.endsAt)}`;
  return block.reason ? `${when} · ${block.reason}` : when;
};
