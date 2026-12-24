"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatEuro, parseEuro, sumCents, toDecimalString } from "@/lib/money";
import { findAllocationProblem } from "@/lib/reconciliation/ledger";
import type {
  Allocation,
  BankLine,
  OpenItem,
} from "@/lib/reconciliation/match";

interface SplitEditorProps {
  line: BankLine;
  items: readonly OpenItem[];
  onSave: (allocations: Allocation[]) => void;
  onCancel: () => void;
}

/** Divides one payment over documents by hand. Amounts are typed without a sign. */
export function SplitEditor({
  line,
  items,
  onSave,
  onCancel,
}: SplitEditorProps) {
  const [amounts, setAmounts] = useState<Record<string, string>>({});
  const openItems = items.filter(({ openAmount }) => openAmount !== 0);

  const allocations = openItems
    .filter(({ id }) => id in amounts)
    .map(({ id, openAmount }) => ({
      itemId: id,
      amount: Math.sign(openAmount) * (parseEuro(amounts[id]) ?? 0),
    }));
  const rest = line.amount - sumCents(allocations.map(({ amount }) => amount));
  const problem = findAllocationProblem(line, allocations, items);

  function toggle(item: OpenItem, isChosen: boolean) {
    const next = { ...amounts };
    if (isChosen) {
      // Start with what fits: the open amount, or the rest if that is smaller.
      const hasSameSign = Math.sign(item.openAmount) === Math.sign(rest);
      const proposal = hasSameSign
        ? Math.min(Math.abs(item.openAmount), Math.abs(rest))
        : Math.abs(item.openAmount);
      next[item.id] = toDecimalString(proposal);
    } else {
      delete next[item.id];
    }
    setAmounts(next);
  }

  return (
    <div className="rounded-control border border-line p-4 md:p-5">
      <h4 className="heading">Choose documents and divide the payment</h4>
      <ul className="mt-3 max-h-80 overflow-y-auto border-y border-line">
        {openItems.map((item) => {
          const isChosen = item.id in amounts;
          return (
            <li
              key={item.id}
              className="flex min-h-14 items-center justify-between gap-3 border-b border-line py-1.5 pr-2 last:border-0"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  className="size-4 shrink-0 accent-accent"
                  checked={isChosen}
                  onChange={(event) => toggle(item, event.target.checked)}
                />
                <span className="min-w-0 text-[0.9375rem]">
                  {item.reference}
                  <span className="block truncate text-sm text-ink-soft">
                    {item.party}, {formatEuro(item.openAmount)} open
                  </span>
                </span>
              </label>
              {isChosen ? (
                <input
                  aria-label={`Amount for ${item.reference} in euros`}
                  inputMode="decimal"
                  className="control w-28 text-right tabular-nums"
                  value={amounts[item.id]}
                  onChange={(event) =>
                    setAmounts({ ...amounts, [item.id]: event.target.value })
                  }
                />
              ) : null}
            </li>
          );
        })}
      </ul>
      <p aria-live="polite" className="mt-3 text-[0.9375rem]">
        {problem ?? "The parts add up to the payment."}
      </p>
      <div className="mt-4 flex gap-2">
        <Button
          size="small"
          disabled={problem !== null}
          onClick={() => onSave(allocations)}
        >
          Book this split
        </Button>
        <Button size="small" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
