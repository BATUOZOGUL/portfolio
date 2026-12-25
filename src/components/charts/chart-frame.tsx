"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";

export interface Series {
  key: string;
  label: string;
  color: string;
}

interface ChartFrameProps {
  title: string;
  description?: string;
  series: readonly Series[];
  /** Set this when the table has more columns than the legend needs. */
  legend?: readonly Series[];
  categoryLabel: string;
  rows: readonly { category: string; values: Record<string, number> }[];
  format: (value: number) => string;
  children: ReactNode;
}

/** Title, legend and an equivalent table for every chart on the site. */
export function ChartFrame({
  title,
  description,
  series,
  legend = series,
  categoryLabel,
  rows,
  format,
  children,
}: ChartFrameProps) {
  const [isTable, setIsTable] = useState(false);

  return (
    <figure className="min-w-0">
      <figcaption className="flex items-start justify-between gap-4">
        <div>
          <h3 className="heading">{title}</h3>
          {description ? (
            <p className="text-sm text-ink-soft">{description}</p>
          ) : null}
        </div>
        <Button
          variant="quiet"
          size="small"
          aria-pressed={isTable}
          onClick={() => setIsTable(!isTable)}
        >
          {isTable ? "Chart" : "Table"}
        </Button>
      </figcaption>
      {legend.length > 1 ? (
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft">
          {legend.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-2">
              <span
                aria-hidden
                className="size-2.5 rounded-[2px]"
                style={{ background: color }}
              />
              {label}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 h-60">
        {rows.length === 0 ? (
          <p className="grid h-full place-items-center text-ink-soft">
            No records match these filters.
          </p>
        ) : isTable ? (
          <div
            className="h-full overflow-auto"
            tabIndex={0}
            role="region"
            aria-label={title}
          >
            <table className="w-full text-left text-sm">
              <thead className="text-ink-soft">
                <tr className="border-b border-line">
                  <th className="py-2 font-normal">{categoryLabel}</th>
                  {series.map(({ key, label }) => (
                    <th key={key} className="py-2 text-right font-normal">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ category, values }) => (
                  <tr
                    key={category}
                    className="border-b border-line last:border-0"
                  >
                    <th scope="row" className="py-2 font-normal">
                      {category}
                    </th>
                    {series.map(({ key }) => (
                      <td key={key} className="py-2 text-right tabular-nums">
                        {format(values[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
    </figure>
  );
}
