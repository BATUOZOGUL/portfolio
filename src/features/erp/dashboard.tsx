"use client";

import { useState } from "react";
import { BarChart } from "@/components/charts/bar-chart";
import { SelectField } from "@/components/ui/field";
import { formatDate, formatMonth } from "@/lib/dates";
import {
  countByStatus,
  inventoryBreakdown,
  monthlyCashFlow,
  monthlyVehicleFlow,
  outstandingInvoices,
  partsBelowMinimum,
  toOpenItems,
  unmatchedLines,
} from "@/lib/erp/selectors";
import type { ErpState } from "@/lib/erp/types";
import { formatEuro, formatEuroCompact, sumCents } from "@/lib/money";

const COLORS = ["var(--series-1)", "var(--series-2)", "var(--series-3)"];

interface DashboardProps {
  state: ErpState;
  onOpen: (view: "inventory" | "finance" | "workshop") => void;
}

export function Dashboard({ state, onOpen }: DashboardProps) {
  const [brand, setBrand] = useState("");
  const [months, setMonths] = useState("6");
  const monthCount = Number(months);

  const brands = [
    ...new Set(state.vehicles.map((vehicle) => vehicle.brand)),
  ].sort();
  const vehicles = state.vehicles.filter((v) => !brand || v.brand === brand);
  const counts = countByStatus(vehicles);
  const openItems = toOpenItems(state);
  const receivable = sumCents(
    openItems.map((i) => i.openAmount).filter((a) => a > 0),
  );
  const payable = sumCents(
    openItems.map((i) => i.openAmount).filter((a) => a < 0),
  );

  const attention = [
    {
      count: unmatchedLines(state).length,
      text: "payments wait for a match",
      view: "finance" as const,
    },
    {
      count: partsBelowMinimum(state).length,
      text: "parts are below their minimum",
      view: "workshop" as const,
    },
    {
      count: outstandingInvoices(state).length,
      text: "documents are not settled",
      view: "finance" as const,
    },
  ];

  return (
    <div className="grid gap-8">
      <div className="flex flex-wrap items-end gap-4">
        <SelectField
          label="Brand"
          value={brand}
          onChange={setBrand}
          className="w-44"
          options={[
            { value: "", label: "All brands" },
            ...brands.map((name) => ({ value: name, label: name })),
          ]}
        />
        <SelectField
          label="Period"
          value={months}
          onChange={setMonths}
          className="w-44"
          options={[
            { value: "3", label: "Last 3 months" },
            { value: "6", label: "Last 6 months" },
            { value: "12", label: "Last 12 months" },
          ]}
        />
      </div>

      <dl className="grid grid-cols-2 gap-px overflow-clip rounded-control border border-line bg-line lg:grid-cols-5">
        {[
          { label: "Available", value: counts.available },
          { label: "Reserved", value: counts.reserved },
          { label: "Sold", value: counts.sold },
          { label: "Still to receive", value: formatEuro(receivable) },
          { label: "Still to pay", value: formatEuro(Math.abs(payable)) },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="bg-surface px-4 py-3.5 max-lg:last:col-span-2"
          >
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="mt-0.5 text-xl heading">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-x-10 gap-y-10 lg:grid-cols-2">
        <BarChart
          title={brand ? `${brand} stock by model` : "Stock by brand"}
          categoryLabel={brand ? "Model" : "Brand"}
          isStacked
          series={[
            { key: "available", label: "Available", color: COLORS[0] },
            { key: "reserved", label: "Reserved", color: COLORS[1] },
            { key: "sold", label: "Sold", color: COLORS[2] },
          ]}
          rows={inventoryBreakdown(state.vehicles, brand || null).map(
            ({ label, available, reserved, sold }) => ({
              category: label,
              values: { available, reserved, sold },
            }),
          )}
        />
        <BarChart
          title="Motorcycles received and sold"
          categoryLabel="Month"
          series={[
            { key: "received", label: "Received", color: COLORS[0] },
            { key: "sold", label: "Sold", color: COLORS[2] },
          ]}
          rows={monthlyVehicleFlow(
            state.vehicles,
            brand || null,
            monthCount,
          ).map(({ month, received, sold }) => ({
            category: formatMonth(month),
            values: { received, sold },
          }))}
        />
        <BarChart
          title="Money in and out"
          description="All brands. Bank payments are not split by brand."
          categoryLabel="Month"
          format={formatEuro}
          formatAxis={formatEuroCompact}
          series={[
            { key: "incoming", label: "In", color: COLORS[0] },
            { key: "outgoing", label: "Out", color: COLORS[1] },
          ]}
          rows={monthlyCashFlow(state, monthCount).map(
            ({ month, incoming, outgoing }) => ({
              category: formatMonth(month),
              values: { incoming, outgoing },
            }),
          )}
        />
        <div className="grid content-start gap-8">
          <div>
            <h3 className="heading">Needs attention</h3>
            <ul className="mt-2">
              {attention.map(({ count, text, view }) => (
                <li key={text} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => onOpen(view)}
                    className="flex min-h-11 w-full items-center gap-3 text-left hover:text-accent"
                  >
                    <span className="w-7 text-right font-medium tabular-nums">
                      {count}
                    </span>
                    {text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="heading">Recent activity</h3>
            <ul className="mt-2 grid gap-2.5 text-[0.9375rem]">
              {state.activity.slice(0, 5).map((entry) => (
                <li key={entry.id} className="grid grid-cols-[1fr_auto] gap-4">
                  <span>{entry.text}</span>
                  <span className="text-sm text-ink-soft">
                    {formatDate(entry.on)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
