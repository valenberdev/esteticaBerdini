import { afterEach, describe, expect, it, vi } from "vitest";
import {
  addDays,
  formatDay,
  formatTime,
  formatTurno,
  isoWeekday,
  todayAr,
  bookableDays,
  startOfDayIso,
  endsAtFrom,
  localToIso,
} from "../../src/lib/dates";

describe("dates", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formatea la hora en Argentina", () => {
    expect(formatTime("2026-12-08T12:00:00Z")).toBe("09:00");
  });

  it("formatea el día", () => {
    expect(formatDay("2026-12-08")).toBe("martes 8/12");
  });

  it("formatea un turno", () => {
    expect(formatTurno("2026-12-08T12:00:00Z")).toBe("martes 8/12, 09:00");
  });

  it("usa el día argentino aunque en UTC ya sea el siguiente", () => {
    expect(formatTurno("2026-12-09T01:30:00Z")).toBe("martes 8/12, 22:30");
  });

  it("suma días cruzando el año", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("calcula el día de la semana ISO", () => {
    expect(isoWeekday("2026-12-07")).toBe(1);
    expect(isoWeekday("2026-12-13")).toBe(7);
  });

  it("devuelve la fecha de hoy en Argentina", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-08T01:30:00Z"));
    expect(todayAr()).toBe("2026-12-07");
  });
});

describe("bookableDays", () => {
  it("empieza mañana, salta los días cerrados y respeta el horizonte", () => {
    const days = bookableDays("2026-12-07", 1, 60, [1, 2, 3, 4]);
    expect(days[0]).toBe("2026-12-08");
    expect(days).not.toContain("2026-12-11");
    expect(days.at(-1)).toBe("2027-02-04");
  });

  it("si hoy es jueves, el primer día es el lunes", () => {
    expect(bookableDays("2026-12-10", 1, 60, [1, 2, 3, 4])[0]).toBe(
      "2026-12-14",
    );
  });
});

describe("startOfDayIso", () => {
  it("devuelve la medianoche argentina en UTC", () => {
    expect(startOfDayIso("2026-12-08")).toBe("2026-12-08T03:00:00.000Z");
  });
});

describe("localToIso / endsAtFrom", () => {
  it("convierte fecha y hora argentinas a ISO", () => {
    expect(localToIso("2026-12-08", "09:00")).toBe("2026-12-08T12:00:00.000Z");
  });

  it("suma minutos para calcular el fin", () => {
    expect(endsAtFrom("2026-12-08T12:00:00.000Z", 90)).toBe(
      "2026-12-08T13:30:00.000Z",
    );
  });
});
