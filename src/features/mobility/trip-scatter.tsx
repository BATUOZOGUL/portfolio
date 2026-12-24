"use client";

import {
  CartesianGrid,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatDate } from "@/lib/dates";
import { co2Of } from "@/lib/mobility/summary";
import {
  DRIVING_PATTERNS,
  TEST_VEHICLES,
  type Trip,
} from "@/lib/mobility/trips";

const PATTERN_COLORS = {
  Urban: "var(--series-1)",
  Rural: "var(--series-2)",
  Motorway: "var(--series-3)",
};

const AXIS_TEXT = { fill: "var(--ink-soft)", fontSize: 12 };

interface Point {
  distance: number;
  consumption: number;
  trip: Trip;
}

function toPoint(trip: Trip): Point {
  return {
    distance: trip.distanceKm,
    consumption: (trip.fuelLitres / trip.distanceKm) * 100,
    trip,
  };
}

function TripTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: readonly { payload?: Point }[];
}) {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;
  const { trip, consumption } = point;
  const vehicle = TEST_VEHICLES.find(({ id }) => id === trip.vehicleId);
  return (
    <div className="rounded-control border border-line-strong bg-raised px-3 py-2 text-sm shadow-panel">
      <p className="font-medium">
        {vehicle?.name}, {trip.pattern.toLowerCase()}
      </p>
      <p className="text-ink-soft">{formatDate(trip.drivenOn)}</p>
      <p className="tabular-nums">
        {trip.distanceKm} km, {consumption.toFixed(1)} L/100 km
      </p>
      <p className="tabular-nums">{co2Of(trip).toFixed(1)} kg CO₂</p>
    </div>
  );
}

/** Every trip as one dot, so the spread behind the averages stays visible. */
export function TripScatter({ trips }: { trips: readonly Trip[] }) {
  return (
    <figure>
      <figcaption>
        <h3 className="heading">Every trip</h3>
        <p className="text-sm text-ink-soft">
          Distance in km against consumption in L/100 km
        </p>
        <ul className="mt-2 flex flex-wrap gap-x-5 text-sm text-ink-soft">
          {DRIVING_PATTERNS.map((pattern) => (
            <li key={pattern} className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2.5 rounded-full"
                style={{ background: PATTERN_COLORS[pattern] }}
              />
              {pattern}
            </li>
          ))}
        </ul>
      </figcaption>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--line)" />
            <XAxis
              type="number"
              dataKey="distance"
              domain={[0, 200]}
              tick={AXIS_TEXT}
              tickLine={false}
              axisLine={{ stroke: "var(--line-strong)" }}
            />
            <YAxis
              type="number"
              dataKey="consumption"
              domain={[0, 12]}
              tick={AXIS_TEXT}
              tickLine={false}
              axisLine={false}
              width={32}
            />
            <Tooltip cursor={false} content={TripTooltip} />
            {DRIVING_PATTERNS.map((pattern) => (
              <Scatter
                key={pattern}
                name={pattern}
                data={trips.filter((t) => t.pattern === pattern).map(toPoint)}
                fill={PATTERN_COLORS[pattern]}
                stroke="var(--surface)"
                strokeWidth={2}
                isAnimationActive={false}
              />
            ))}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
