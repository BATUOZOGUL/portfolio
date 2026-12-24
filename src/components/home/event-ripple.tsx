"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { cn } from "@/lib/cn";

const MODULES = [
  "Inventory",
  "Finance",
  "Workshop",
  "Parts",
  "Reporting",
] as const;
type Module = (typeof MODULES)[number];

const EVENTS: { name: string; effects: Partial<Record<Module, string>> }[] = [
  {
    name: "A motorcycle is sold",
    effects: {
      Inventory: "Leaves the available stock and is locked against edits",
      Finance: "A sales invoice opens, due in 14 days",
      Reporting: "Sold this month goes up by one",
    },
  },
  {
    name: "A service job is finished",
    effects: {
      Workshop: "The work order closes",
      Parts: "Used parts leave the shelf, and low stock raises an alert",
      Reporting: "The job appears in the service history",
    },
  },
  {
    name: "A payment arrives",
    effects: {
      Finance: "The payment finds its invoice, which becomes paid",
      Reporting: "The outstanding amount drops",
    },
  },
  {
    name: "A delivery comes in",
    effects: {
      Parts: "Quantities rise and the alert disappears",
      Workshop: "A job that was waiting for parts can be completed",
    },
  },
];

/** Shows why the modules belong in one system: one event, several consequences. */
export function EventRipple() {
  const [eventIndex, setEventIndex] = useState(0);
  const { effects } = EVENTS[eventIndex];

  return (
    <div className="grid overflow-clip panel md:grid-cols-[15rem_1fr]">
      <div className="border-line bg-raised p-3 max-md:border-b md:border-r">
        <h3 className="px-3 pt-2 pb-3 heading">When this happens</h3>
        <ul className="grid gap-1 max-md:grid-cols-2">
          {EVENTS.map(({ name }, index) => (
            <li key={name}>
              <button
                type="button"
                aria-pressed={index === eventIndex}
                onClick={() => setEventIndex(index)}
                className={cn(
                  "min-h-11 w-full rounded-control px-3 py-2 text-left text-[0.9375rem] leading-snug transition-colors",
                  index === eventIndex
                    ? "bg-accent font-medium text-accent-contrast"
                    : "text-ink-soft hover:bg-surface-hover hover:text-ink",
                )}
              >
                {name}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <dl aria-live="polite" className="divide-y divide-line">
        {MODULES.map((module, index) => {
          const effect = effects[module];
          return (
            <div
              key={module}
              className="grid min-h-[4.25rem] grid-cols-[6.5rem_1fr] items-center gap-4 px-5 py-3"
            >
              <dt
                className={cn(
                  "font-medium transition-colors",
                  effect ? "text-ink" : "text-ink-soft",
                )}
              >
                {module}
              </dt>
              <dd className="text-[0.9375rem] leading-snug">
                <AnimatePresence mode="wait" initial={false}>
                  <m.span
                    key={`${eventIndex}`}
                    className={cn(
                      "block",
                      effect ? "text-ink" : "text-ink-soft",
                    )}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 0.2,
                      delay: effect ? index * 0.07 : 0,
                    }}
                  >
                    {effect ?? "Nothing changes"}
                  </m.span>
                </AnimatePresence>
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}
