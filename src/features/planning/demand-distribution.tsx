import { chanceOfEnough } from "@/lib/planning/order";

const MAX_BARS = 36;

const ZONES = {
  stock: { label: "Enough without an order", color: "var(--series-1)" },
  order: { label: "Enough with this order", color: "var(--series-2)" },
  short: { label: "Not enough", color: "var(--series-3)" },
} as const;

interface DemandDistributionProps {
  /** Simulated use in the period, sorted. */
  totals: readonly number[];
  available: number;
  quantity: number;
}

function percentage(share: number) {
  return `${Math.round(share * 100)}%`;
}

/** How often each amount of use occurred in the simulation. */
export function DemandDistribution({
  totals,
  available,
  quantity,
}: DemandDistributionProps) {
  const highest = totals[totals.length - 1];
  const step = Math.max(1, Math.ceil((highest + 1) / MAX_BARS));
  const bars = Array.from({ length: Math.floor(highest / step) + 1 }, () => ({
    stock: 0,
    order: 0,
    short: 0,
  }));
  for (const total of totals) {
    const zone =
      total <= available
        ? "stock"
        : total <= available + quantity
          ? "order"
          : "short";
    bars[Math.floor(total / step)][zone] += 1;
  }
  const tallest = Math.max(
    ...bars.map(({ stock, order, short }) => stock + order + short),
  );

  const withoutOrder = chanceOfEnough(totals, available);
  const withOrder = chanceOfEnough(totals, available + quantity);
  const shares = {
    stock: withoutOrder,
    order: withOrder - withoutOrder,
    short: 1 - withOrder,
  };
  const zones = Object.keys(ZONES) as (keyof typeof ZONES)[];

  return (
    <div>
      <div
        role="img"
        aria-label={`Simulated use in the period, from ${totals[0]} to ${highest} pieces. Enough in ${percentage(withOrder)} of the futures with this order, and in ${percentage(withoutOrder)} without it.`}
        className="flex h-32 items-end gap-0.5 border-b border-line-strong"
      >
        {bars.map((bar, index) => (
          <div
            key={index}
            className="flex h-full max-w-6 flex-1 flex-col justify-end overflow-clip rounded-t-[3px]"
          >
            {zones.toReversed().map((zone) => (
              <div
                key={zone}
                className="transition-[height] duration-200"
                style={{
                  height: `${(bar[zone] / tallest) * 100}%`,
                  background: ZONES[zone].color,
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-ink-soft tabular-nums">
        <span>0</span>
        <span>{highest} pieces used</span>
      </div>
      <dl className="mt-3 grid gap-1.5 text-sm">
        {zones.map((zone) => (
          <div key={zone} className="flex items-center gap-2">
            <span
              aria-hidden
              className="size-2.5 rounded-[2px]"
              style={{ background: ZONES[zone].color }}
            />
            <dt className="text-ink-soft">{ZONES[zone].label}</dt>
            <dd className="ml-auto tabular-nums">{percentage(shares[zone])}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
