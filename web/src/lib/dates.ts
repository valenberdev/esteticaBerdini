export const TIME_ZONE = "America/Argentina/Buenos_Aires";

const partsOf = (date: Date, options: Intl.DateTimeFormatOptions) =>
  Object.fromEntries(
    new Intl.DateTimeFormat("es-AR", { timeZone: TIME_ZONE, ...options })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );

export const toArDate = (iso: string): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(
    new Date(iso),
  );

export const todayAr = (): string => toArDate(new Date().toISOString());

export const formatTime = (iso: string): string => {
  const parts = partsOf(new Date(iso), {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return `${parts.hour}:${parts.minute}`;
};

export const formatDay = (date: string): string => {
  const parts = partsOf(new Date(`${date}T12:00:00-03:00`), {
    weekday: "long",
    day: "numeric",
    month: "numeric",
  });
  return `${parts.weekday} ${parts.day}/${parts.month}`;
};

export const formatTurno = (iso: string): string =>
  `${formatDay(toArDate(iso))}, ${formatTime(iso)}`;

export const addDays = (date: string, days: number): string => {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
};

export const isoWeekday = (date: string): number => {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
};

export const bookableDays = (
  today: string,
  minDaysAhead: number,
  horizonDays: number,
  openWeekdays: number[],
): string[] => {
  const days: string[] = [];
  for (let offset = minDaysAhead; offset <= horizonDays; offset++) {
    const day = addDays(today, offset);
    if (openWeekdays.includes(isoWeekday(day))) days.push(day);
  }
  return days;
};

export const startOfDayIso = (date: string): string =>
  new Date(`${date}T00:00:00-03:00`).toISOString();

export const localToIso = (date: string, time: string): string =>
  new Date(`${date}T${time}:00-03:00`).toISOString();

export const endsAtFrom = (startsAt: string, minutes: number): string =>
  new Date(Date.parse(startsAt) + minutes * 60_000).toISOString();
