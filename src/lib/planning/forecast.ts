import { WEEKS_PER_YEAR } from "./parts";

export const FORECAST_METHODS = [
  "average",
  "smoothing",
  "seasonal",
  "intermittent",
] as const;
export type ForecastMethod = (typeof FORECAST_METHODS)[number];

const AVERAGE_WINDOW = 8;
const LEVEL_WEIGHT = 0.15;
const CROSTON_WEIGHT = 0.1;
const SEASON_WINDOW = 3;
const SEASON_PRIOR = 4;

/** Length of the test period, and of the block that every test forecasts. */
const TEST_WEEKS = 52;
const TEST_BLOCK = 4;

function mean(values: readonly number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((total, value) => total + value, 0) / values.length;
}

/** Every step moves the level a little towards the newest value. */
function smooth(values: readonly number[]): number {
  let level = mean(values.slice(0, AVERAGE_WINDOW));
  for (const value of values.slice(AVERAGE_WINDOW)) {
    level += LEVEL_WEIGHT * (value - level);
  }
  return level;
}

/**
 * Relative use for each week of the year. Neighbouring weeks are pooled and the
 * result is pulled towards 1, because two or three years are little evidence.
 * Index 0 is the first week after the history.
 *
 * A part that is unused in most weeks gets no season. A handful of uses would
 * otherwise look like a pattern.
 */
function seasonalFactors(history: readonly number[]): number[] {
  const years = Math.floor(history.length / WEEKS_PER_YEAR);
  if (years === 0) return new Array<number>(WEEKS_PER_YEAR).fill(1);
  const whole = history.slice(-years * WEEKS_PER_YEAR);
  const average = mean(whole);
  const usedWeeks = whole.filter((value) => value > 0).length;
  if (usedWeeks < whole.length / 2) {
    return new Array<number>(WEEKS_PER_YEAR).fill(1);
  }

  return Array.from({ length: WEEKS_PER_YEAR }, (_, week) => {
    let total = SEASON_PRIOR * average;
    let count = SEASON_PRIOR;
    for (let year = 0; year < years; year += 1) {
      for (let shift = -SEASON_WINDOW; shift <= SEASON_WINDOW; shift += 1) {
        const position = (week + shift + WEEKS_PER_YEAR) % WEEKS_PER_YEAR;
        total += whole[year * WEEKS_PER_YEAR + position];
        count += 1;
      }
    }
    return total / count / average;
  });
}

function forecastSeasonal(history: readonly number[], weeks: number): number[] {
  const factors = seasonalFactors(history);
  const factorAt = (offset: number) =>
    factors[((offset % WEEKS_PER_YEAR) + WEEKS_PER_YEAR) % WEEKS_PER_YEAR];
  const level = smooth(
    history.map((value, index) => value / factorAt(index - history.length)),
  );
  return Array.from({ length: weeks }, (_, week) => level * factorAt(week));
}

/**
 * Croston's method with the Syntetos-Boylan correction, for parts that are not
 * used in most weeks. It smooths the size of a use and the gap between uses.
 */
function croston(history: readonly number[]): number {
  let size: number | null = null;
  let interval = 1;
  let gap = 1;
  for (const value of history) {
    if (value === 0) {
      gap += 1;
      continue;
    }
    if (size === null) {
      size = value;
      interval = gap;
    } else {
      size += CROSTON_WEIGHT * (value - size);
      interval += CROSTON_WEIGHT * (gap - interval);
    }
    gap = 1;
  }
  return size === null ? 0 : (1 - CROSTON_WEIGHT / 2) * (size / interval);
}

/** Expected use for each of the coming weeks. */
export function forecast(
  method: ForecastMethod,
  history: readonly number[],
  weeks: number,
): number[] {
  if (method === "seasonal") return forecastSeasonal(history, weeks);
  const level = {
    average: () => mean(history.slice(-AVERAGE_WINDOW)),
    smoothing: () => smooth(history),
    intermittent: () => croston(history),
  }[method]();
  return new Array<number>(weeks).fill(level);
}

export interface BacktestResult {
  method: ForecastMethod;
  /** Root mean square error of the use over four weeks, in pieces. */
  error: number;
  /** Variance of the weekly errors, relative to the forecast. At least 1. */
  dispersion: number;
}

/**
 * Pretends to stand at each week of the past year and to forecast the weeks
 * after it. A forecast only ever sees data from before its own date.
 */
export function backtest(
  method: ForecastMethod,
  history: readonly number[],
): BacktestResult {
  const first = Math.max(AVERAGE_WINDOW, history.length - TEST_WEEKS);
  const last = history.length - TEST_BLOCK;
  const blockErrors: number[] = [];
  const weekErrors: number[] = [];
  const expected: number[] = [];

  for (let week = first; week <= last; week += 1) {
    const predicted = forecast(method, history.slice(0, week), TEST_BLOCK);
    const actual = history.slice(week, week + TEST_BLOCK);
    const difference = TEST_BLOCK * mean(actual) - TEST_BLOCK * mean(predicted);
    blockErrors.push(difference ** 2);
    weekErrors.push((actual[0] - predicted[0]) ** 2);
    expected.push(predicted[0]);
  }

  const level = mean(expected);
  return {
    method,
    error: Math.sqrt(mean(blockErrors)),
    dispersion: level > 0 ? Math.max(1, mean(weekErrors) / level) : 1,
  };
}

export function compareMethods(history: readonly number[]): BacktestResult[] {
  return FORECAST_METHODS.map((method) => backtest(method, history));
}

/** The method with the smallest error. The simpler one wins a tie. */
export function bestResult(results: readonly BacktestResult[]): BacktestResult {
  return results.reduce((best, result) =>
    result.error < best.error ? result : best,
  );
}
