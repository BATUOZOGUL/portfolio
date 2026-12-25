import {
  bestResult,
  compareMethods,
  forecast,
  type ForecastMethod,
} from "./forecast";
import {
  coverTotals,
  coverWeeks,
  type PlanSettings,
  quantile,
  simulateFutures,
} from "./order";
import { type PlannedPart, WEEKS_PER_YEAR } from "./parts";

const REPLAY_RUNS = 400;
/** The rule of thumb: keep one and a half times the average use. */
const FIXED_LEVEL_FACTOR = 1.5;

export interface ReplayResult {
  /** Stock at the end of every week. */
  stock: number[];
  weeksShort: number;
  piecesShort: number;
  averageStock: number;
}

interface RunOptions {
  demand: readonly number[];
  leadTimeWeeks: number;
  orderEveryWeeks: number;
  packSize: number;
  startStock: number;
  /** Level to fill up to, decided at the start of the given week. */
  targetAt: (week: number) => number;
}

/** Runs one ordering rule against demand that really occurred in the data. */
export function runPolicy(options: RunOptions): ReplayResult {
  const { demand, leadTimeWeeks, orderEveryWeeks, packSize } = options;
  const arrivals = new Map<number, number>();
  const stockByWeek: number[] = [];
  let stock = options.startStock;
  let inTransit = 0;
  let weeksShort = 0;
  let piecesShort = 0;

  demand.forEach((used, week) => {
    const arriving = arrivals.get(week) ?? 0;
    stock += arriving;
    inTransit -= arriving;

    if (week % orderEveryWeeks === 0) {
      const missing = options.targetAt(week) - stock - inTransit;
      const quantity = Math.ceil(Math.max(0, missing) / packSize) * packSize;
      if (leadTimeWeeks === 0) {
        stock += quantity;
      } else if (quantity > 0) {
        arrivals.set(week + leadTimeWeeks, quantity);
        inTransit += quantity;
      }
    }

    // A piece that is not on the shelf is counted as short and not delivered later.
    const short = Math.max(0, used - stock);
    if (short > 0) weeksShort += 1;
    piecesShort += short;
    stock = Math.max(0, stock - used);
    stockByWeek.push(stock);
  });

  return {
    stock: stockByWeek,
    weeksShort,
    piecesShort,
    averageStock:
      stockByWeek.reduce((total, value) => total + value, 0) /
      Math.max(1, stockByWeek.length),
  };
}

export interface ReplayComparison {
  method: ForecastMethod;
  fixedLevel: number;
  planner: ReplayResult;
  fixed: ReplayResult;
}

/**
 * Repeats the past year with the planner and with a fixed level. The method is
 * chosen, and every forecast made, with data from before that moment.
 */
export function replayYear(
  part: PlannedPart,
  settings: PlanSettings,
): ReplayComparison {
  const start = part.demand.length - WEEKS_PER_YEAR;
  const before = part.demand.slice(0, start);
  const { method, dispersion } = bestResult(compareMethods(before));
  const weeks = coverWeeks(part.leadTimeWeeks, settings);

  const yearBefore = before.slice(-WEEKS_PER_YEAR);
  const averageUse =
    yearBefore.reduce((total, value) => total + value, 0) / WEEKS_PER_YEAR;
  const fixedLevel = Math.ceil(FIXED_LEVEL_FACTOR * averageUse * weeks);

  const shared = {
    demand: part.demand.slice(start),
    leadTimeWeeks: part.leadTimeWeeks + settings.delayWeeks,
    orderEveryWeeks: settings.orderEveryWeeks,
    packSize: part.packSize,
    startStock: fixedLevel,
  };

  return {
    method,
    fixedLevel,
    fixed: runPolicy({ ...shared, targetAt: () => fixedLevel }),
    planner: runPolicy({
      ...shared,
      targetAt: (week) => {
        const expected = forecast(
          method,
          part.demand.slice(0, start + week),
          weeks,
        );
        const futures = simulateFutures(
          expected,
          dispersion,
          900 + week,
          REPLAY_RUNS,
        );
        return quantile(coverTotals(futures, weeks), settings.serviceLevel);
      },
    }),
  };
}
