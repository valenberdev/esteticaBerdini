import { describe, expect, it } from "vitest";
import {
  groupByDay,
  monthGrid,
  weekDays,
  focusDate,
  describeBlock,
} from "../../src/admin/agenda";

describe("groupByDay", () => {
  it("agrupa por día argentino", () => {
    const items = [
      { id: "a", startsAt: "2026-12-08T12:00:00Z" },
      { id: "b", startsAt: "2026-12-09T00:30:00Z" },
      { id: "c", startsAt: "2026-12-09T12:00:00Z" },
    ];
    const groups = groupByDay(items);
    expect(groups["2026-12-08"].map((i) => i.id)).toEqual(["a", "b"]);
    expect(groups["2026-12-09"].map((i) => i.id)).toEqual(["c"]);
  });
});

describe("weekDays", () => {
  it("devuelve los días abiertos de la semana del día dado", () => {
    expect(weekDays("2026-12-09", [1, 2, 3, 4])).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
    ]);
  });

  it("funciona si el día dado es domingo", () => {
    expect(weekDays("2026-12-13", [1, 2, 3, 4])[0]).toBe("2026-12-07");
  });
});

describe("monthGrid", () => {
  it("arma semanas de lunes a domingo que cubren el mes", () => {
    const grid = monthGrid(2026, 12);
    expect(grid[0][0]).toBe("2026-11-30");
    expect(grid[0][1]).toBe("2026-12-01");
    expect(grid.at(-1)?.at(-1)).toBe("2027-01-03");
    expect(grid).toHaveLength(5);
    expect(grid.every((week) => week.length === 7)).toBe(true);
  });
});

describe("focusDate", () => {
  const open = [1, 2, 3, 4];

  it("de semana a día: hoy si está en la semana", () => {
    expect(focusDate("semana", "dia", "2026-12-10", "2026-12-08", open)).toBe(
      "2026-12-08",
    );
  });

  it("de semana a día: primer día de atención si hoy no está", () => {
    expect(focusDate("semana", "dia", "2026-12-17", "2026-12-08", open)).toBe(
      "2026-12-14",
    );
  });

  it("de mes a día: primer día de atención de otro mes", () => {
    expect(focusDate("mes", "dia", "2027-01-01", "2026-12-08", open)).toBe(
      "2027-01-04",
    );
  });

  it("de mes a semana: hoy si está en el mes", () => {
    expect(focusDate("mes", "semana", "2026-12-01", "2026-12-08", open)).toBe(
      "2026-12-08",
    );
  });

  it("de semana a mes: usa el primer día de atención de la semana", () => {
    expect(focusDate("semana", "mes", "2026-12-31", "2026-12-08", open)).toBe(
      "2026-12-28",
    );
  });

  it("de día a semana mantiene la fecha", () => {
    expect(focusDate("dia", "semana", "2026-12-09", "2026-12-08", open)).toBe(
      "2026-12-09",
    );
  });
});

describe("describeBlock", () => {
  it("un día completo", () => {
    expect(
      describeBlock({
        id: 1,
        startsAt: "2026-12-10T03:00:00.000Z",
        endsAt: "2026-12-11T03:00:00.000Z",
        reason: "",
      }),
    ).toBe("jueves 10/12 · Todo el día");
  });

  it("varios días completos con motivo", () => {
    expect(
      describeBlock({
        id: 1,
        startsAt: "2026-12-21T03:00:00.000Z",
        endsAt: "2027-01-01T03:00:00.000Z",
        reason: "Vacaciones",
      }),
    ).toBe("lunes 21/12 al jueves 31/12 · Todo el día · Vacaciones");
  });

  it("una franja horaria", () => {
    expect(
      describeBlock({
        id: 1,
        startsAt: "2026-12-07T16:15:00.000Z",
        endsAt: "2026-12-07T18:30:00.000Z",
        reason: "trámite",
      }),
    ).toBe("lunes 7/12 · 13:15–15:30 · trámite");
  });
});
