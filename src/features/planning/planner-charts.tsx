"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame, type Series } from "@/components/charts/chart-frame";
import { formatDate } from "@/lib/dates";
import type { PartForecast } from "@/lib/planning/order";
import {
  type PlannedPart,
  weekStart,
  WEEKS_PER_YEAR,
} from "@/lib/planning/parts";
import type { ReplayComparison } from "@/lib/planning/replay";

const AXIS_TEXT = { fill: "var(--ink-soft)", fontSize: 12 };
const HISTORY_SHOWN = 40;

const oneDecimal = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 1 });

/** Weeks without a value, such as the forecast for a past week, show a dash. */
function formatPieces(value: number | undefined) {
  return value === undefined ? "–" : oneDecimal.format(value);
}

interface Row {
  category: string;
  values: Record<string, number>;
}

interface TooltipContentProps {
  active?: boolean;
  payload?: readonly { payload?: Row }[];
}

function tooltipFor(series: readonly Series[]) {
  return function PlannerTooltip({ active, payload }: TooltipContentProps) {
    const row = payload?.[0]?.payload;
    if (!active || !row) return null;
    return (
      <div className="rounded-control border border-line-strong bg-raised px-3 py-2 text-sm shadow-panel">
        <p className="font-medium">Week of {row.category}</p>
        {series
          .filter(({ key }) => row.values[key] !== undefined)
          .map(({ key, label, color }) => (
            <p key={key} className="flex items-center gap-2 tabular-nums">
              <span
                aria-hidden
                className="h-0.5 w-3"
                style={{ background: color }}
              />
              <span className="text-ink-soft">{label}</span>
              <span className="ml-auto pl-4">
                {formatPieces(row.values[key])}
              </span>
            </p>
          ))}
      </div>
    );
  };
}

function axes() {
  return [
    <CartesianGrid key="grid" vertical={false} stroke="var(--line)" />,
    <XAxis
      key="x"
      dataKey="category"
      tickLine={false}
      axisLine={{ stroke: "var(--line-strong)" }}
      tick={AXIS_TEXT}
      tickMargin={8}
      minTickGap={36}
      tickFormatter={(week: string) => week.split(" ").slice(0, 2).join(" ")}
    />,
    <YAxis
      key="y"
      allowDecimals={false}
      tickLine={false}
      axisLine={false}
      tick={AXIS_TEXT}
      width={32}
    />,
  ];
}

const FORECAST_SERIES: Series[] = [
  { key: "used", label: "Used", color: "var(--series-1)" },
  { key: "expected", label: "Expected", color: "var(--series-2)" },
];
const FORECAST_TABLE_SERIES: Series[] = [
  ...FORECAST_SERIES,
  {
    key: "low",
    label: "Low",
    color: "color-mix(in oklab, var(--series-2) 35%, transparent)",
  },
  {
    key: "high",
    label: "High",
    color: "color-mix(in oklab, var(--series-2) 35%, transparent)",
  },
];
const ForecastTooltip = tooltipFor(FORECAST_TABLE_SERIES);

export function ForecastChart({
  part,
  forecast,
}: {
  part: PlannedPart;
  forecast: PartForecast;
}) {
  const history: Row[] = part.demand
    .slice(-HISTORY_SHOWN)
    .map((used, index) => ({
      category: formatDate(weekStart(index - HISTORY_SHOWN)),
      values: { used },
    }));
  const coming: Row[] = forecast.expected.map((expected, week) => ({
    category: formatDate(weekStart(week)),
    values: { expected, low: forecast.low[week], high: forecast.high[week] },
  }));
  const rows = [...history, ...coming];

  return (
    <ChartFrame
      title="Use per week"
      description="The shaded range holds about eight out of ten weeks."
      categoryLabel="Week of"
      series={FORECAST_TABLE_SERIES}
      legend={FORECAST_SERIES}
      rows={rows}
      format={formatPieces}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
        >
          {axes()}
          <Tooltip
            cursor={{ fill: "var(--surface-hover)" }}
            content={ForecastTooltip}
          />
          <Bar
            dataKey="values.used"
            fill="var(--series-1)"
            maxBarSize={12}
            radius={[3, 3, 0, 0]}
            isAnimationActive={false}
          />
          <Area
            dataKey={({ values }: Row) =>
              values.low === undefined ? null : [values.low, values.high]
            }
            stroke="none"
            fill="var(--series-2)"
            fillOpacity={0.22}
            activeDot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="values.expected"
            stroke="var(--series-2)"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

const REPLAY_SERIES: Series[] = [
  { key: "planner", label: "Planner", color: "var(--series-1)" },
  { key: "fixed", label: "Fixed level", color: "var(--series-3)" },
];
const ReplayTooltip = tooltipFor(REPLAY_SERIES);

export function ReplayChart({ replay }: { replay: ReplayComparison }) {
  const rows: Row[] = replay.planner.stock.map((planner, week) => ({
    category: formatDate(weekStart(week - WEEKS_PER_YEAR)),
    values: { planner, fixed: replay.fixed.stock[week] },
  }));

  return (
    <ChartFrame
      title="Stock at the end of each week"
      categoryLabel="Week of"
      series={REPLAY_SERIES}
      rows={rows}
      format={formatPieces}
    >
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart
          data={rows}
          margin={{ top: 8, right: 4, bottom: 0, left: 0 }}
        >
          {axes()}
          <Tooltip
            cursor={{ stroke: "var(--line-strong)" }}
            content={ReplayTooltip}
          />
          {REPLAY_SERIES.map(({ key, color }) => (
            <Line
              key={key}
              dataKey={`values.${key}`}
              stroke={color}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
