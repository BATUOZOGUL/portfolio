"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef } from "react";
import { cn } from "@/lib/cn";

interface TabsProps<Id extends string> {
  label: string;
  tabs: readonly { id: Id; label: string; badge?: number }[];
  active: Id;
  onChange: (id: Id) => void;
  children: ReactNode;
}

export function Tabs<Id extends string>({
  label,
  tabs,
  active,
  onChange,
  children,
}: TabsProps<Id>) {
  const baseId = useId();
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const index = tabs.findIndex(({ id }) => id === active);
    const nextIndex = (index + step + tabs.length) % tabs.length;
    onChange(tabs[nextIndex].id);
    listRef.current
      ?.querySelectorAll<HTMLButtonElement>("[role=tab]")
      [nextIndex].focus();
  }

  return (
    <>
      <div
        ref={listRef}
        role="tablist"
        aria-label={label}
        onKeyDown={handleKeyDown}
        className="flex overflow-x-auto border-b border-line px-2"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === active;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`${baseId}-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              className={cn(
                "-mb-px flex min-h-12 items-center gap-2 border-b-2 px-4 text-sm whitespace-nowrap -outline-offset-4 transition-colors",
                isActive
                  ? "border-accent font-medium text-ink"
                  : "border-transparent text-ink-soft hover:text-ink",
              )}
            >
              {tab.label}
              {tab.badge ? (
                <span className="rounded-tag bg-surface-hover px-1.5 text-xs tabular-nums">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <div
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={`${baseId}-${active}`}
        className="p-4 md:p-6"
      >
        {children}
      </div>
    </>
  );
}
