"use client";

import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { ChartFrame, type Series } from "./chart-frame";

interface BarChartProps {
  title: string;
  description?: string;
  categoryLabel: string;
  series: readonly Series[];
  rows: readonly { category: string; values: Record<string, number> }[];
  format?: (value: number) => string;
  formatAxis?: (value: number) => string;
  isStacked?: boolean;
}

interface TooltipContentProps {
  active?: boolean;
  label?: string | number;
  payload?: readonly { dataKey?: unknown; value?: unknown }[];
}

const AXIS_TEXT = { fill: "var(--ink-soft)", fontSize: 12 };

export function BarChart({
  title,
  description,
  categoryLabel,
  series,
  rows,
  format = String,
  formatAxis = format,
  isStacked = false,
}: BarChartProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const data = rows.map(({ category, values }) => ({ category, ...values }));

  function renderTooltip({ active, label, payload }: TooltipContentProps) {
    if (!active || !payload?.length) return null;
    return (
      <div className="rounded-control border border-line-strong bg-raised px-3 py-2 text-sm shadow-panel">
        <p className="font-medium">{label}</p>
        {series.map(({ key, label: name, color }) => {
          const entry = payload.find(({ dataKey }) => dataKey === key);
          return (
            <p key={key} className="flex items-center gap-2 tabular-nums">
              <span
                aria-hidden
                className="h-0.5 w-3"
                style={{ background: color }}
              />
              <span className="text-ink-soft">{name}</span>
              <span className="ml-auto pl-4">
                {format(Number(entry?.value ?? 0))}
              </span>
            </p>
          );
        })}
      </div>
    );
  }

  return (
    <ChartFrame
      {...{ title, description, categoryLabel, series, rows, format }}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart
          data={data}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
          barGap={2}
          barCategoryGap="24%"
        >
          <CartesianGrid vertical={false} stroke="var(--line)" />
          <XAxis
            dataKey="category"
            tickLine={false}
            axisLine={{ stroke: "var(--line-strong)" }}
            tick={AXIS_TEXT}
            tickMargin={8}
            interval="equidistantPreserveStart"
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TEXT}
            tickFormatter={formatAxis}
            width={48}
          />
          <Tooltip
            cursor={{ fill: "var(--surface-hover)" }}
            content={renderTooltip}
          />
          {series.map(({ key, label, color }, index) => (
            <Bar
              key={key}
              dataKey={key}
              name={label}
              fill={color}
              stackId={isStacked ? "stack" : undefined}
              maxBarSize={24}
              // The surface-coloured edge keeps stacked segments apart.
              stroke={isStacked ? "var(--surface)" : undefined}
              strokeWidth={isStacked ? 1 : 0}
              radius={
                !isStacked || index === series.length - 1 ? [4, 4, 0, 0] : 0
              }
              isAnimationActive={!prefersReducedMotion}
              animationDuration={350}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
