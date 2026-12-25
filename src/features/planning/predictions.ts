import {
  type BacktestResult,
  bestResult,
  compareMethods,
  type ForecastMethod,
} from "@/lib/planning/forecast";
import { forecastPart, type PartForecast } from "@/lib/planning/order";
import type { PlannedPart } from "@/lib/planning/parts";

export interface Prediction {
  results: BacktestResult[];
  best: BacktestResult;
  used: BacktestResult;
  forecast: PartForecast;
}

const resultsByPart = new Map<string, BacktestResult[]>();
const forecasts = new Map<string, PartForecast>();

/**
 * Forecasts depend only on the history and the method, so each one is
 * calculated once and kept while the controls move.
 */
export function predict(
  part: PlannedPart,
  chosen?: ForecastMethod,
): Prediction {
  let results = resultsByPart.get(part.id);
  if (!results) {
    results = compareMethods(part.demand);
    resultsByPart.set(part.id, results);
  }
  const best = bestResult(results);
  const used = results.find(({ method }) => method === chosen) ?? best;

  const key = `${part.id} ${used.method}`;
  let forecast = forecasts.get(key);
  if (!forecast) {
    forecast = forecastPart(part, used);
    forecasts.set(key, forecast);
  }
  return { results, best, used, forecast };
}
