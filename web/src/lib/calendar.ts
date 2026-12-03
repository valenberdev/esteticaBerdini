import { addDays, isoWeekday } from "./dates";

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

export const formatMonth = (month: string): string =>
  new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));

export const shiftMonth = (month: string, delta: number): string => {
  const [year, monthNumber] = month.split("-").map(Number);
  const total = year * 12 + (monthNumber - 1) + delta;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, "0")}`;
};

export const weekdayLabels = ["L", "M", "M", "J", "V", "S", "D"];
