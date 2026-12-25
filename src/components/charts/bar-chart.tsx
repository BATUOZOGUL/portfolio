"use client";

import dynamic from "next/dynamic";
import { WhenNear } from "@/components/ui/when-near";
import type { BarPlotProps } from "./bar-plot";
import { ChartFrame } from "./chart-frame";

const BarPlot = dynamic(() => import("./bar-plot"), { ssr: false });

interface BarChartProps extends BarPlotProps {
  title: string;
  description?: string;
  categoryLabel: string;
}

/** The chart library is large, so it loads when a chart is about to be seen. */
export function BarChart({
  title,
  description,
  categoryLabel,
  ...plot
}: BarChartProps) {
  const { series, rows, format = String } = plot;
  return (
    <ChartFrame
      {...{ title, description, categoryLabel, series, rows, format }}
    >
      <WhenNear distance={200} className="h-full" fallback={null}>
        <BarPlot {...plot} />
      </WhenNear>
    </ChartFrame>
  );
}
