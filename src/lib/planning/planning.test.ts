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
  chanceOfEnough,
  coverWeeks,
  forecastPart,
  planOrder,
  type PlanSettings,
  quantile,
} from "./order";
import { createPlannedParts, weekStart } from "./parts";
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
      expect(plan.quantity % part.packSize).toBe(0);
      expect(
        chanceOfEnough(plan.totals, plan.available + plan.quantity),
      ).toBeGreaterThanOrEqual(SETTINGS.serviceLevel);
      if (plan.quantity > 0) {
        expect(plan.available + plan.quantity - part.packSize).toBeLessThan(
          plan.target,
        );
      }
    }
  });

  it("never lowers the target for more certainty or later deliveries", () => {
    const part = findPart("front-tyre");
    const prediction = forecastPart(
      part,
      bestResult(compareMethods(part.demand)),
    );
    const target = (change: Partial<PlanSettings>) =>
      planOrder(part, prediction, { ...SETTINGS, ...change }).target;
    expect(target({ serviceLevel: 0.99 })).toBeGreaterThan(
      target({ serviceLevel: 0.8 }),
    );
    expect(target({ delayWeeks: 3 })).toBeGreaterThan(target({}));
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
      targetAt: () => 5,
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
