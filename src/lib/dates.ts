/** ISO calendar date, for example "2026-11-30". Dates here never carry a time. */
export type IsoDate = string;

/** The demonstrations run on a fixed "today" so that every visit looks the same. */
export const DEMO_TODAY: IsoDate = "2026-11-30";

const MILLISECONDS_PER_DAY = 86_400_000;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const monthFormatter = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  timeZone: "UTC",
});

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function formatDate(date: IsoDate): string {
  return dateFormatter.format(new Date(`${date}T00:00:00Z`));
}

export function addDays(date: IsoDate, days: number): IsoDate {
  const time = Date.parse(`${date}T00:00:00Z`) + days * MILLISECONDS_PER_DAY;
  return new Date(time).toISOString().slice(0, 10);
}

export function daysBetween(from: IsoDate, to: IsoDate): number {
  const difference =
    Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`);
  return Math.round(difference / MILLISECONDS_PER_DAY);
}

/** The last `count` months up to and including the month of `end`, as "YYYY-MM". */
export function lastMonths(end: IsoDate, count: number): string[] {
  const [year, month] = end.split("-").map(Number);
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1 - (count - 1 - index), 1));
    return date.toISOString().slice(0, 7);
  });
}

export function formatMonth(month: string): string {
  return monthFormatter.format(new Date(`${month}-01T00:00:00Z`));
}
