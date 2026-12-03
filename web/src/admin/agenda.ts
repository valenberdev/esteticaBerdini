import { addDays, isoWeekday, toArDate } from "../lib/dates";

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

export const monthGrid = (year: number, month: number): string[][] => {
  const first = `${year}-${String(month).padStart(2, "0")}-01`;
  const start = addDays(first, 1 - isoWeekday(first));
  const weeks: string[][] = [];
  let cursor = start;
  do {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cursor, i)));
    cursor = addDays(cursor, 7);
  } while (cursor.slice(0, 7) === first.slice(0, 7));
  return weeks;
};
