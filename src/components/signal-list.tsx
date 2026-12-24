import { Check, Minus, X } from "lucide-react";
import type { Signal } from "@/lib/reconciliation/match";

const OUTCOMES = {
  match: { Icon: Check, label: "Matches", className: "text-good" },
  partial: { Icon: Minus, label: "Partly matches", className: "text-warn" },
  mismatch: { Icon: X, label: "Does not match", className: "text-bad" },
} as const;

/** The evidence for and against a match, one line per comparison. */
export function SignalList({ signals }: { signals: readonly Signal[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {signals.map(({ label, outcome, detail }) => {
        const { Icon, label: outcomeLabel, className } = OUTCOMES[outcome];
        return (
          <li
            key={label}
            className="grid grid-cols-[1.25rem_1fr] gap-x-3 py-2.5 text-[0.9375rem] sm:grid-cols-[1.25rem_9rem_1fr]"
          >
            <Icon
              size={17}
              aria-label={outcomeLabel}
              className={`mt-1 ${className}`}
            />
            <span>{label}</span>
            <span className="text-ink-soft max-sm:col-start-2">{detail}</span>
          </li>
        );
      })}
    </ul>
  );
}
