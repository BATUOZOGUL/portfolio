"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { SelectField } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { formatDate } from "@/lib/dates";
import {
  co2ByWeek,
  consumptionByPattern,
  filterTrips,
  summariseTrips,
} from "@/lib/mobility/summary";
import {
  createTrips,
  DRIVING_PATTERNS,
  type DrivingPattern,
  TEST_VEHICLES,
} from "@/lib/mobility/trips";
import { TripScatter } from "./trip-scatter";

const wholeNumber = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 0,
});
const oneDecimal = new Intl.NumberFormat("en-GB", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/** "17 Nov 2026" without the year, to fit under a bar. */
function shortDate(date: string) {
  return formatDate(date).split(" ").slice(0, 2).join(" ");
}

export function MobilityDemo() {
  const [trips] = useState(createTrips);
  const [vehicleId, setVehicleId] = useState("");
  const [pattern, setPattern] = useState<DrivingPattern | "All">("All");

  const filtered = filterTrips(trips, {
    vehicleId: vehicleId || null,
    pattern: pattern === "All" ? null : pattern,
  });
  const summary = summariseTrips(filtered);
  const average = (value: number | null, unit: string) =>
    value === null ? "No trips" : `${oneDecimal.format(value)} ${unit}`;

  return (
    <DemoFrame
      title="Trip dashboard"
      notice="Synthetic trips generated for this page. These are not research data or findings."
      actions={
        <Button
          variant="secondary"
          size="small"
          onClick={() => {
            setVehicleId("");
            setPattern("All");
          }}
        >
          <RotateCcw size={15} aria-hidden /> Reset filters
        </Button>
      }
    >
      <div className="grid gap-8 p-4 md:p-6">
        <div className="flex flex-wrap items-end gap-4">
          <SelectField
            label="Vehicle"
            className="w-52"
            value={vehicleId}
            onChange={setVehicleId}
            options={[
              { value: "", label: "All vehicles" },
              ...TEST_VEHICLES.map(({ id, name }) => ({
                value: id,
                label: name,
              })),
            ]}
          />
          <Segmented
            label="Driving pattern"
            value={pattern}
            onChange={setPattern}
            options={(["All", ...DRIVING_PATTERNS] as const).map((value) => ({
              value,
              label: value,
            }))}
          />
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-clip rounded-control border border-line bg-line lg:grid-cols-4">
          {[
            {
              label: "Distance",
              value: `${wholeNumber.format(summary.distanceKm)} km`,
            },
            {
              label: "Fuel",
              value: `${wholeNumber.format(summary.fuelLitres)} L`,
            },
            {
              label: "Average consumption",
              value: average(summary.litresPer100Km, "L/100 km"),
            },
            {
              label: "Average CO₂",
              value: average(summary.gramsPerKm, "g/km"),
            },
          ].map(({ label, value }) => (
            <div key={label} className="bg-surface px-4 py-3.5">
              <dt className="text-sm text-ink-soft">{label}</dt>
              <dd className="mt-0.5 text-xl heading">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
          <BarChart
            title="Consumption by driving pattern"
            description="Litres per 100 km, next to an invented reference value"
            categoryLabel="Pattern"
            format={(value) => `${oneDecimal.format(value)} L`}
            formatAxis={(value) => wholeNumber.format(value)}
            series={[
              { key: "measured", label: "Driven", color: "var(--series-1)" },
              {
                key: "reference",
                label: "Reference",
                color: "var(--series-2)",
              },
            ]}
            rows={consumptionByPattern(filtered).map((row) => ({
              category: row.pattern,
              values: {
                measured: row.measured ?? 0,
                reference: row.reference ?? 0,
              },
            }))}
          />
          <BarChart
            title="CO₂ per week"
            description="Kilograms, calculated from fuel used"
            categoryLabel="Week of"
            format={(value) => `${wholeNumber.format(value)} kg`}
            formatAxis={(value) => wholeNumber.format(value)}
            series={[{ key: "co2", label: "CO₂", color: "var(--series-1)" }]}
            rows={co2ByWeek(filtered).map(({ weekStart, co2Kg }) => ({
              category: shortDate(weekStart),
              values: { co2: co2Kg },
            }))}
          />
          <div className="lg:col-span-2">
            <TripScatter trips={filtered} />
          </div>
        </div>
      </div>
    </DemoFrame>
  );
}
