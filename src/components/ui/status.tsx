import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone = "good" | "warn" | "bad" | "info" | "neutral";

const DOT: Record<Tone, string> = {
  good: "bg-good",
  warn: "bg-warn",
  bad: "bg-bad",
  info: "bg-blue",
  neutral: "bg-ink-soft",
};

/** A dot with a word. The word carries the meaning, the colour only supports it. */
export function Status({
  tone,
  children,
}: {
  tone: Tone;
  children: ReactNode;
}) {
  return (
    <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
      <span aria-hidden className={cn("size-2 rounded-[2px]", DOT[tone])} />
      {children}
    </span>
  );
}
