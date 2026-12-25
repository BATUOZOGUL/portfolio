import { createRandom } from "@/lib/random";
import { type BacktestResult, forecast } from "./forecast";
import type { PlannedPart } from "./parts";
import { demandDistribution, piecesAt, sampleDemand } from "./sampling";

/** Longest period the controls can ask for: 4 weeks delivery, 4 delay, 4 rhythm. */
export const HORIZON_WEEKS = 12;
const RUNS = 2_000;

export interface PlanSettings {
  /** Wanted chance, from 0 to 1, that the stock lasts until the next delivery. */
  serviceLevel: number;
  /** Weeks that suppliers deliver later than agreed. */
  delayWeeks: number;
  /** Weeks between two order moments. */
  orderEveryWeeks: number;
}

/** Possible futures: one row per run, one column per week. */
export function simulateFutures(
  expected: readonly number[],
  dispersion: number,
  seed: number,
  runs = RUNS,
): number[][] {
  const { next } = createRandom(seed);
  const weeks = expected.map((mean) => demandDistribution(mean, dispersion));
  return Array.from({ length: runs }, () =>
    weeks.map((distribution) => sampleDemand(distribution, next)),
  );
}

/** Smallest value that covers at least the given share of the outcomes. */
export function quantile(sorted: readonly number[], share: number): number {
  const index = Math.ceil(share * sorted.length - 1e-9) - 1;
  return sorted[Math.min(sorted.length - 1, Math.max(0, index))];
}

const ascending = (a: number, b: number) => a - b;

/**
 * An order placed today has to last until the next order arrives: the delivery
 * time plus the time until the next order moment.
 */
export function coverWeeks(
  leadTimeWeeks: number,
  { delayWeeks, orderEveryWeeks }: PlanSettings,
): number {
  return Math.min(HORIZON_WEEKS, leadTimeWeeks + delayWeeks + orderEveryWeeks);
}

/** Use in the period to cover, one total per simulated future, sorted. */
export function coverTotals(
  futures: readonly number[][],
  weeks: number,
): number[] {
  return futures
    .map((future) => {
      let total = 0;
      for (let week = 0; week < weeks; week += 1) total += future[week];
      return total;
    })
    .sort(ascending);
}

export interface PartForecast {
  expected: number[];
  /** Range that contains about eight out of ten outcomes per week. */
  low: number[];
  high: number[];
  futures: number[][];
}

export function forecastPart(
  part: PlannedPart,
  { method, dispersion }: BacktestResult,
): PartForecast {
  const expected = forecast(method, part.demand, HORIZON_WEEKS);
  const weeks = expected.map((mean) => demandDistribution(mean, dispersion));
  return {
    expected,
    futures: simulateFutures(expected, dispersion, 77),
    low: weeks.map((distribution) => piecesAt(distribution, 0.1)),
    high: weeks.map((distribution) => piecesAt(distribution, 0.9)),
  };
}

export interface OrderPlan {
  weeks: number;
  /** Expected use in the period. */
  expected: number;
  /** Stock level that reaches the wanted certainty. */
  target: number;
  available: number;
  /** Suggested order, in whole packs. */
  quantity: number;
  /** Simulated use in the period, sorted. */
  totals: number[];
}

/** Share of the simulated futures in which this many pieces are enough. */
export function chanceOfEnough(
  totals: readonly number[],
  pieces: number,
): number {
  return totals.filter((total) => total <= pieces).length / totals.length;
}

export function planOrder(
  part: PlannedPart,
  { expected, futures }: PartForecast,
  settings: PlanSettings,
): OrderPlan {
  const weeks = coverWeeks(part.leadTimeWeeks, settings);
  const totals = coverTotals(futures, weeks);
  const target = quantile(totals, settings.serviceLevel);
  const available = part.stock + part.onOrder;
  const packs = Math.ceil(Math.max(0, target - available) / part.packSize);
  return {
    weeks,
    expected: expected
      .slice(0, weeks)
      .reduce((total, value) => total + value, 0),
    target,
    available,
    quantity: packs * part.packSize,
    totals,
  };
}
