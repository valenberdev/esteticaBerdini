import { describe, expect, it } from "vitest";
import { groupByDay, monthGrid, weekDays } from "../../src/admin/agenda";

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
