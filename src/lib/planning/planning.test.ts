import { describe, expect, it } from "vitest";
import { createRandom } from "@/lib/random";
import {
  backtest,
  bestResult,
  compareMethods,
  forecast,
  FORECAST_METHODS,
} from "./forecast";
import {
  arrivalsPerWeek,
  assessOrder,
  coverWeeks,
  findEarlyShortage,
  forecastPart,
  neededDelivery,
  planOrder,
  type PlanSettings,
  quantile,
  shortagesPerWeek,
} from "./order";
import { createPlannedParts, type PlannedPart, weekStart } from "./parts";
import { replayYear, runPolicy } from "./replay";
import { demandDistribution, sampleDemand } from "./sampling";

const SETTINGS: PlanSettings = {
  serviceLevel: 0.95,
  delayWeeks: 0,
  orderEveryWeeks: 2,
};
const parts = createPlannedParts();
const findPart = (id: string) => {
  const part = parts.find((candidate) => candidate.id === id);
  if (!part) throw new Error(`Unknown part ${id}`);
  return part;
};
const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

describe("sampling", () => {
  it.each([
    [0.4, 1],
    [3, 1],
    [3, 2.5],
  ])("keeps mean %f and dispersion %f", (mean, dispersion) => {
    const { next } = createRandom(1);
    const distribution = demandDistribution(mean, dispersion);
    const draws = Array.from({ length: 40_000 }, () =>
      sampleDemand(distribution, next),
    );
    const average = sum(draws) / draws.length;
    const variance =
      sum(draws.map((draw) => (draw - average) ** 2)) / draws.length;
    expect(Math.abs(average / mean - 1)).toBeLessThan(0.05);
    expect(Math.abs(variance / (mean * dispersion) - 1)).toBeLessThan(0.08);
  });
});

describe("synthetic demand", () => {
  it("is the same on every visit", () => {
    expect(createPlannedParts()).toEqual(parts);
    expect(weekStart(0)).toBe("2026-11-30");
    expect(weekStart(-1)).toBe("2026-11-23");
  });

  it("covers three years with whole pieces", () => {
    for (const { demand } of parts) {
      expect(demand).toHaveLength(156);
      expect(demand.every((n) => Number.isInteger(n) && n >= 0)).toBe(true);
    }
  });
});

describe("forecasting", () => {
  it("returns the level of a constant series with every method", () => {
    const constant = new Array<number>(156).fill(6);
    for (const method of ["average", "smoothing", "seasonal"] as const) {
      for (const value of forecast(method, constant, 4)) {
        expect(value).toBeCloseTo(6);
      }
    }
    // The bias correction of Croston's method lowers a constant series.
    expect(forecast("intermittent", constant, 1)[0]).toBeCloseTo(5.7);
  });

  it("handles a part that was never used", () => {
    const unused = new Array<number>(156).fill(0);
    for (const method of FORECAST_METHODS) {
      expect(forecast(method, unused, 3)).toEqual([0, 0, 0]);
      expect(backtest(method, unused).error).toBe(0);
    }
  });

  it("follows the season of the year", () => {
    const wave = Array.from(
      { length: 156 },
      (_, week) => 10 + 8 * Math.cos((week / 52) * 2 * Math.PI),
    );
    const expected = forecast("seasonal", wave, 52);
    expect(expected[0]).toBeGreaterThan(14);
    expect(expected[26]).toBeLessThan(6);
    expect(bestResult(compareMethods(wave)).method).toBe("seasonal");
  });

  it("does not read a season into occasional use", () => {
    const { demand } = findPart("clutch-plates");
    expect(forecast("seasonal", demand, 26)).toEqual(
      forecast("smoothing", demand, 26),
    );
  });

  it("divides size by interval for occasional use", () => {
    const everyFourth = Array.from({ length: 156 }, (_, week) =>
      week % 4 === 3 ? 8 : 0,
    );
    expect(forecast("intermittent", everyFourth, 1)[0]).toBeCloseTo(1.9);
  });
});

describe("ordering", () => {
  it("takes the smallest quantity that is enough", () => {
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2);
    expect(quantile([1, 2, 3, 4], 0.51)).toBe(3);
    expect(quantile([1, 2, 3, 4], 1)).toBe(4);
  });

  it("covers delivery, delay and the time to the next order", () => {
    expect(coverWeeks(2, { ...SETTINGS, delayWeeks: 1 })).toBe(5);
  });

  it("orders whole packs that reach the wanted certainty", () => {
    for (const part of parts) {
      const prediction = forecastPart(
        part,
        bestResult(compareMethods(part.demand)),
      );
      const plan = planOrder(part, prediction, SETTINGS);
      const enoughWith = (quantity: number) =>
        assessOrder(part, prediction.futures, plan, SETTINGS, quantity)
          .enoughAfter;
      expect(plan.quantity % part.packSize).toBe(0);
      expect(enoughWith(plan.quantity)).toBeGreaterThanOrEqual(
        SETTINGS.serviceLevel,
      );
      // One pack less would not be enough.
      if (plan.quantity > 0) {
        expect(enoughWith(plan.quantity - part.packSize)).toBeLessThan(
          SETTINGS.serviceLevel,
        );
      }
    }
  });

  it("never lowers the need for more certainty or later deliveries", () => {
    const part = findPart("front-tyre");
    const prediction = forecastPart(
      part,
      bestResult(compareMethods(part.demand)),
    );
    const needed = (change: Partial<PlanSettings>) =>
      planOrder(part, prediction, { ...SETTINGS, ...change }).needed;
    expect(needed({ serviceLevel: 0.99 })).toBeGreaterThan(
      needed({ serviceLevel: 0.8 }),
    );
    expect(needed({ delayWeeks: 3 })).toBeGreaterThanOrEqual(needed({}));
  });
});

describe("the moment of a delivery", () => {
  // 25 pieces for 21 needed looks like plenty, but 20 of them come too late.
  const part: PlannedPart = {
    ...findPart("brake-pads"),
    stock: 5,
    incoming: [{ quantity: 20, week: 2 }],
    leadTimeWeeks: 2,
    packSize: 1,
  };
  const futures = [new Array<number>(12).fill(7)];
  const settings = { ...SETTINGS, orderEveryWeeks: 1 };
  const plan = planOrder(part, { expected: futures[0], futures }, settings);

  it("sees a shortage that the total hides", () => {
    const arrivals = arrivalsPerWeek(part.incoming, 0, 3);
    expect(shortagesPerWeek(futures[0], part.stock, arrivals)).toEqual([
      2, 7, 0,
    ]);
  });

  it("does not claim that an order today solves this week", () => {
    expect(plan).toMatchObject({ weeks: 3, arrivalWeek: 2, quantity: 0 });
    const outlook = assessOrder(part, futures, plan, settings, 100);
    expect(outlook.risks).toEqual([1, 1, 0]);
    expect(outlook.enoughAfter).toBe(1);
    expect(outlook.averageShort).toBe(9);
    expect(findEarlyShortage(part, futures, plan, settings)).toEqual({
      chance: 1,
      week: 0,
    });
  });

  it("moves every delivery when suppliers are late, and counts it once", () => {
    expect(arrivalsPerWeek(part.incoming, 1, 5)).toEqual([0, 0, 0, 20, 0]);
    expect(arrivalsPerWeek(part.incoming, 3, 5)).toEqual([0, 0, 0, 0, 0]);
  });

  it("asks for the pieces missing from the arrival on", () => {
    // Nothing is left when the order arrives. Week 2 and 3 need 14 pieces.
    expect(neededDelivery([7, 7, 7, 7], 5, [0, 0, 0, 0], 2)).toBe(14);
    // The 20 pieces of week 3 cannot help in week 2.
    expect(neededDelivery([7, 7, 7, 7], 5, [0, 0, 0, 20], 2)).toBe(7);
  });

  it("finds no early shortage when the shelf is full enough", () => {
    const full = { ...part, stock: 14 };
    expect(findEarlyShortage(full, futures, plan, settings)).toBeNull();
  });
});

describe("replay", () => {
  it("follows stock, deliveries and shortages week by week", () => {
    const result = runPolicy({
      demand: [3, 4, 5, 0],
      leadTimeWeeks: 1,
      orderEveryWeeks: 1,
      packSize: 1,
      startStock: 5,
      orderAt: ({ stock, incoming }) =>
        5 - stock - sum(incoming.map(({ quantity }) => quantity)),
    });
    // Two pieces are short in week 1, and two again after 3 arrive in week 2.
    expect(result.stock).toEqual([2, 0, 0, 2]);
    expect(result.weeksShort).toBe(2);
    expect(result.piecesShort).toBe(4);
  });

  it("does not use the year it replays to choose or forecast", () => {
    const part = findPart("oil-filter");
    const changed = {
      ...part,
      demand: part.demand.map((n, week) => (week >= 130 ? n + 20 : n)),
    };
    const original = replayYear(part, SETTINGS);
    const altered = replayYear(changed, SETTINGS);
    expect(altered.method).toBe(original.method);
    expect(altered.planner.stock.slice(0, 26)).toEqual(
      original.planner.stock.slice(0, 26),
    );
  });
});
