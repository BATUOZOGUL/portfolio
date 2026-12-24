"use client";

import { useState } from "react";
import { type Role, roles } from "@/content/experience";
import { cn } from "@/lib/cn";

const FIRST_YEAR = 2022;
const LAST_YEAR = 2026;
const TOTAL_MONTHS = (LAST_YEAR - FIRST_YEAR + 1) * 12;

function monthIndex(month: string): number {
  const [year, monthOfYear] = month.split("-").map(Number);
  return (year - FIRST_YEAR) * 12 + monthOfYear - 1;
}

/** Position on the scale in percent. An open end runs to the edge. */
function spanOf(start: string, end: string | null) {
  const from = monthIndex(start);
  const to = end ? monthIndex(end) + 1 : TOTAL_MONTHS;
  return {
    left: `${(from / TOTAL_MONTHS) * 100}%`,
    width: `${((to - from) / TOTAL_MONTHS) * 100}%`,
  };
}

const YEARS = Array.from(
  { length: LAST_YEAR - FIRST_YEAR + 1 },
  (_, index) => FIRST_YEAR + index,
);

function Scale({
  selectedId,
  onSelect,
}: {
  selectedId: string;
  onSelect: (role: Role) => void;
}) {
  return (
    <div className="relative hidden pb-8 md:block">
      <div aria-hidden className="absolute inset-0 flex">
        {YEARS.map((year) => (
          <div
            key={year}
            className="flex flex-1 items-end border-l border-line"
          >
            <span className="pl-2 text-sm text-ink-soft tabular-nums">
              {year}
            </span>
          </div>
        ))}
      </div>
      <div className="relative h-32">
        <div
          className="absolute top-3 flex h-9 items-center rounded-control border border-line-strong bg-raised px-3 text-sm text-ink-soft"
          style={spanOf("2022-09", "2026-06")}
        >
          BSc Data Science and AI, Maastricht University
        </div>
        {roles.map((role) => (
          <button
            key={role.id}
            type="button"
            title={role.organisation}
            aria-pressed={role.id === selectedId}
            onClick={() => onSelect(role)}
            style={spanOf(role.start, role.end)}
            className={cn(
              "absolute top-16 h-11 overflow-hidden rounded-control px-1.5 text-left text-xs font-medium text-ellipsis whitespace-nowrap transition-colors",
              role.id === selectedId
                ? "bg-accent text-accent-contrast"
                : "bg-surface-hover text-ink hover:bg-line-strong",
            )}
          >
            {role.organisation}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ExperienceTimeline() {
  const [selectedId, setSelectedId] = useState(roles[0].id);

  return (
    <div>
      <Scale selectedId={selectedId} onSelect={({ id }) => setSelectedId(id)} />
      <ol className="md:mt-10">
        {roles.map((role) => (
          <li
            key={role.id}
            className="grid gap-x-10 gap-y-4 border-t border-line py-8 md:grid-cols-[19rem_1fr]"
          >
            <div
              className={cn(
                "border-l-2 pl-4 transition-colors duration-300 md:-ml-[18px]",
                role.id === selectedId
                  ? "border-accent"
                  : "border-transparent max-md:border-line",
              )}
            >
              <h3 className="text-xl heading">{role.title}</h3>
              <p className="mt-1">
                {role.organisation}
                {role.place ? `, ${role.place}` : null}
              </p>
              <p className="mt-1 text-sm text-ink-soft">{role.period}</p>
            </div>
            <ul
              className={cn(
                "grid max-w-[68ch] gap-2 transition-colors duration-300",
                role.id === selectedId ? "text-ink" : "text-ink-soft",
              )}
            >
              {role.points.map((point) => (
                <li key={point} className="grid grid-cols-[1rem_1fr]">
                  <span
                    aria-hidden
                    className="mt-[0.7em] h-px w-2 bg-ink-soft"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
