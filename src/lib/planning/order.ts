import { createRandom } from "@/lib/random";
import { type BacktestResult, forecast } from "./forecast";
import type { Delivery, PlannedPart } from "./parts";
import { demandDistribution, piecesAt, sampleDemand } from "./sampling";

/** Longest period the controls can ask for: 4 weeks delivery, 4 delay, 4 rhythm. */
export const HORIZON_WEEKS = 12;
const RUNS = 2_000;

export interface PlanSettings {
  /** Wanted chance, from 0 to 1, that the order lasts until the next delivery. */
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

/** Pieces that arrive at the start of each week. */
export function arrivalsPerWeek(
  deliveries: readonly Delivery[],
  delayWeeks: number,
  weeks: number,
): number[] {
  const arrivals = new Array<number>(weeks).fill(0);
  for (const { quantity, week } of deliveries) {
    if (week + delayWeeks < weeks) arrivals[week + delayWeeks] += quantity;
  }
  return arrivals;
}

/**
 * Pieces short in each week. A delivery comes in before the work of that week
 * starts. Work that finds an empty shelf is lost, so a later delivery does not
 * repair an earlier shortage.
 */
export function shortagesPerWeek(
  demand: readonly number[],
  stock: number,
  arrivals: readonly number[],
): number[] {
  let onShelf = stock;
  return arrivals.map((arriving, week) => {
    onShelf += arriving;
    const short = Math.max(0, demand[week] - onShelf);
    onShelf = Math.max(0, onShelf - demand[week]);
    return short;
  });
}

/**
 * Smallest delivery in the given week that prevents every shortage from that
 * week on. Shortages before it cannot be prevented any more.
 */
export function neededDelivery(
  demand: readonly number[],
  stock: number,
  arrivals: readonly number[],
  arrivalWeek: number,
): number {
  let onShelf = stock;
  let needed = 0;
  arrivals.forEach((arriving, week) => {
    onShelf += arriving - demand[week];
    // From the arrival on, a negative balance is what the delivery must cover.
    if (week >= arrivalWeek) needed = Math.max(needed, -onShelf);
    else onShelf = Math.max(0, onShelf);
  });
  return needed;
}

export interface OrderPlan {
  /** Weeks from now until the next order can arrive. */
  weeks: number;
  /** Week in which an order placed today arrives, 0 is this week. */
  arrivalWeek: number;
  /** Expected use in the period. */
  expected: number;
  /** Pieces that reach the wanted certainty, before rounding to packs. */
  needed: number;
  /** Suggested order, in whole packs. */
  quantity: number;
}

export function planOrder(
  part: PlannedPart,
  { expected, futures }: Pick<PartForecast, "expected" | "futures">,
  settings: PlanSettings,
): OrderPlan {
  const weeks = coverWeeks(part.leadTimeWeeks, settings);
  const arrivalWeek = part.leadTimeWeeks + settings.delayWeeks;
  const arrivals = arrivalsPerWeek(part.incoming, settings.delayWeeks, weeks);
  const needed = quantile(
    futures
      .map((future) =>
        neededDelivery(future, part.stock, arrivals, arrivalWeek),
      )
      .sort((a, b) => a - b),
    settings.serviceLevel,
  );
  return {
    weeks,
    arrivalWeek,
    expected: expected
      .slice(0, weeks)
      .reduce((total, value) => total + value, 0),
    needed,
    quantity: Math.ceil(needed / part.packSize) * part.packSize,
  };
}

export interface Outlook {
  /** Chance of a shortage in each week. */
  risks: number[];
  /** Chance that nothing is short from the arrival of today's order on. */
  enoughAfter: number;
  /** Average number of pieces short in the whole period. */
  averageShort: number;
}

/** What happens to the shelf, week by week, when this many pieces are ordered. */
export function assessOrder(
  part: PlannedPart,
  futures: readonly number[][],
  { weeks, arrivalWeek }: OrderPlan,
  { delayWeeks }: PlanSettings,
  quantity: number,
): Outlook {
  const arrivals = arrivalsPerWeek(part.incoming, delayWeeks, weeks);
  arrivals[arrivalWeek] += quantity;

  const shortRuns = new Array<number>(weeks).fill(0);
  let enoughRuns = 0;
  let piecesShort = 0;
  for (const future of futures) {
    const shortages = shortagesPerWeek(future, part.stock, arrivals);
    shortages.forEach((short, week) => {
      if (short > 0) shortRuns[week] += 1;
      piecesShort += short;
    });
    if (shortages.slice(arrivalWeek).every((short) => short === 0)) {
      enoughRuns += 1;
    }
  }
  return {
    risks: shortRuns.map((count) => count / futures.length),
    enoughAfter: enoughRuns / futures.length,
    averageShort: piecesShort / futures.length,
  };
}

export interface EarlyShortage {
  /** Chance of a shortage before an order placed today can arrive. */
  chance: number;
  /** First week in which that chance passes the accepted risk. */
  week: number;
}

/** A risk that today's order cannot remove, or null when it is acceptable. */
export function findEarlyShortage(
  part: PlannedPart,
  futures: readonly number[][],
  { weeks, arrivalWeek }: OrderPlan,
  { delayWeeks, serviceLevel }: PlanSettings,
): EarlyShortage | null {
  const arrivals = arrivalsPerWeek(part.incoming, delayWeeks, weeks);
  const firstShortages = futures.map((future) =>
    shortagesPerWeek(future, part.stock, arrivals).findIndex(
      (short) => short > 0,
    ),
  );
  const chanceUpTo = (week: number) =>
    firstShortages.filter((first) => first !== -1 && first <= week).length /
    futures.length;

  for (let week = 0; week < arrivalWeek; week += 1) {
    if (chanceUpTo(week) > 1 - serviceLevel + 1e-9) {
      return { chance: chanceUpTo(arrivalWeek - 1), week };
    }
  }
  return null;
}
