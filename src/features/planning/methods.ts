import type { ForecastMethod } from "@/lib/planning/forecast";

export const METHODS: Record<
  ForecastMethod,
  { name: string; explanation: string }
> = {
  average: {
    name: "Moving average",
    explanation: "The mean of the last eight weeks",
  },
  smoothing: {
    name: "Exponential smoothing",
    explanation: "Every week counts, recent weeks count more",
  },
  seasonal: {
    name: "Seasonal",
    explanation: "Smoothing with a factor for the time of year",
  },
  intermittent: {
    name: "Intermittent",
    explanation: "Croston’s method, for parts that are rarely used",
  },
};
