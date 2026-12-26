"use client";

import { useEffect, useRef, useState } from "react";
import { SignalList } from "@/components/signal-list";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { Status } from "@/components/ui/status";
import { formatDate } from "@/lib/dates";
import {
  invoiceStatus,
  toOpenItems,
  unmatchedLines,
} from "@/lib/erp/selectors";
import type { Invoice, InvoiceKind } from "@/lib/erp/types";
import { cn } from "@/lib/cn";
import { formatEuro } from "@/lib/money";
import { type BankLine, suggestMatches } from "@/lib/reconciliation/match";
import { invoiceTone } from "./tones";
import type { Erp } from "./use-erp";

const KIND_LABELS: Record<InvoiceKind, string> = {
  sales: "Sales invoice",
  purchase: "Purchase invoice",
  "credit-note": "Credit note",
};

const TABLE_LIMIT = 12;

function Amount({ cents }: { cents: number }) {
  return (
    <span className="tabular-nums">
      {cents > 0 ? "+" : ""}
      {formatEuro(cents)}
    </span>
  );
}

function ReviewItem({ line, erp }: { line: BankLine; erp: Erp }) {
  const openItems = toOpenItems(erp.state);
  const [suggestion] = suggestMatches(line, openItems);
  // The miniature links one payment to one invoice. Splits live in the
  // reconciliation demonstration.
  const allocation =
    suggestion?.allocations.length === 1
      ? suggestion.allocations[0]
      : undefined;
  const [chosenId, setChosenId] = useState(allocation?.itemId ?? "");

  const choices = openItems.filter(
    (item) => Math.sign(item.openAmount) === Math.sign(line.amount),
  );
  // The chosen invoice may have been settled by another payment meanwhile.
  const isChoiceOpen = choices.some(({ id }) => id === chosenId);

  return (
    <li className="border-t border-line py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-medium">{line.description}</p>
        <p className="font-medium">
          <Amount cents={line.amount} />
        </p>
      </div>
      <p className="text-sm text-ink-soft">{formatDate(line.bookedOn)}</p>
      {suggestion && allocation ? (
        <details className="mt-3">
          <summary className="text-sm text-ink-soft hover:text-ink">
            Why{" "}
            {openItems.find(({ id }) => id === allocation.itemId)?.reference} is
            suggested
          </summary>
          <div className="mt-2">
            <SignalList signals={suggestion.signals} />
          </div>
        </details>
      ) : (
        <p className="mt-2 text-sm text-ink-soft">
          No document explains this payment. It needs a person.
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <select
          aria-label={`Invoice for ${line.description}`}
          className="control min-w-0 flex-1"
          value={isChoiceOpen ? chosenId : ""}
          onChange={(event) => setChosenId(event.target.value)}
        >
          <option value="">Choose an open document</option>
          {choices.map((item) => (
            <option key={item.id} value={item.id}>
              {item.reference}, {item.party},{" "}
              {formatEuro(Math.abs(item.openAmount))}
            </option>
          ))}
        </select>
        <Button
          size="small"
          className="min-h-10"
          disabled={!isChoiceOpen || erp.isSaving}
          onClick={() =>
            erp.run({
              type: "match-transaction",
              transactionId: line.id,
              invoiceId: chosenId,
            })
          }
        >
          Match
        </Button>
      </div>
    </li>
  );
}

function InvoiceTable({
  erp,
  highlightedId,
}: {
  erp: Erp;
  highlightedId: string | null;
}) {
  const { state } = erp;
  const highlighted = state.invoices.find(({ id }) => id === highlightedId);
  const [filter, setFilter] = useState<"open" | "paid" | "credit">(
    highlighted && invoiceStatus(state, highlighted) === "paid"
      ? "paid"
      : "open",
  );
  const rowRef = useRef<HTMLTableRowElement>(null);

  // The visitor came here for this one document, so the focus goes there too.
  useEffect(() => rowRef.current?.focus(), []);

  const isShown = (invoice: Invoice) => {
    if (filter === "credit") return invoice.kind === "credit-note";
    return (invoiceStatus(state, invoice) === "paid") === (filter === "paid");
  };
  const matches = state.invoices.filter(isShown);
  const rows = matches.slice(0, TABLE_LIMIT);
  // An older invoice can fall outside the most recent ones.
  if (highlighted && matches.includes(highlighted)) {
    if (!rows.includes(highlighted)) rows.unshift(highlighted);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg heading">Documents</h3>
        <Segmented
          label="Documents to show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "open", label: "Outstanding" },
            { value: "paid", label: "Paid" },
            { value: "credit", label: "Credit notes" },
          ]}
        />
      </div>
      {matches.length === 0 ? (
        <p className="py-10 text-center text-ink-soft">
          Nothing here. Every document in this group is settled.
        </p>
      ) : (
        <table className="mt-3 w-full text-left text-[0.9375rem]">
          <thead className="border-b border-line text-sm text-ink-soft">
            <tr>
              <th className="py-2 font-normal">Document</th>
              <th className="py-2 font-normal max-sm:hidden">Due</th>
              <th className="py-2 font-normal">Status</th>
              <th className="py-2 text-right font-normal">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((invoice) => {
              const status = invoiceStatus(state, invoice);
              return (
                <tr
                  key={invoice.id}
                  ref={invoice.id === highlightedId ? rowRef : undefined}
                  tabIndex={invoice.id === highlightedId ? -1 : undefined}
                  className={cn(
                    "border-b border-line",
                    invoice.id === highlightedId &&
                      "bg-surface-hover outline-1 -outline-offset-1 outline-accent",
                  )}
                >
                  <td className="py-2.5">
                    {invoice.number}
                    <span className="block text-sm text-ink-soft">
                      {KIND_LABELS[invoice.kind]}, {invoice.party}
                    </span>
                  </td>
                  <td className="py-2.5 text-ink-soft max-sm:hidden">
                    {formatDate(invoice.dueOn)}
                  </td>
                  <td className="py-2.5">
                    <Status tone={invoiceTone[status]}>{status}</Status>
                  </td>
                  <td className="py-2.5 text-right tabular-nums">
                    {formatEuro(invoice.total)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {matches.length > TABLE_LIMIT ? (
        <p className="mt-3 text-sm text-ink-soft">
          The {TABLE_LIMIT} most recent of {matches.length}
        </p>
      ) : null}
    </div>
  );
}

function TransactionTable({ erp }: { erp: Erp }) {
  const { state } = erp;
  const [direction, setDirection] = useState<"all" | "in" | "out">("all");
  const matches = state.transactions.filter(
    ({ amount }) =>
      direction === "all" || (direction === "in" ? amount > 0 : amount < 0),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg heading">Bank transactions</h3>
        <Segmented
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: "all", label: "All" },
            { value: "in", label: "Incoming" },
            { value: "out", label: "Outgoing" },
          ]}
        />
      </div>
      <table className="mt-3 w-full text-left text-[0.9375rem]">
        <thead className="sr-only">
          <tr>
            <th>Transaction</th>
            <th>Match</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {matches.slice(0, TABLE_LIMIT).map((transaction) => {
            const invoice = state.invoices.find(
              ({ id }) => id === transaction.invoiceId,
            );
            return (
              <tr
                key={transaction.id}
                className="border-b border-line first:border-t"
              >
                <td className="py-2.5">
                  {transaction.description}
                  <span className="block text-sm text-ink-soft">
                    {formatDate(transaction.bookedOn)}
                  </span>
                </td>
                <td className="py-2.5">
                  {invoice ? (
                    <Button
                      variant="quiet"
                      size="small"
                      disabled={erp.isSaving}
                      aria-label={`Undo match of ${transaction.description}`}
                      onClick={() =>
                        erp.run({
                          type: "unmatch-transaction",
                          transactionId: transaction.id,
                        })
                      }
                    >
                      Undo match
                    </Button>
                  ) : (
                    <Status tone="warn">unmatched</Status>
                  )}
                </td>
                <td className="py-2.5 text-right">
                  <Amount cents={transaction.amount} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {matches.length > TABLE_LIMIT ? (
        <p className="mt-3 text-sm text-ink-soft">
          The {TABLE_LIMIT} most recent of {matches.length}
        </p>
      ) : null}
    </div>
  );
}

export function Finance({
  erp,
  highlightedId,
}: {
  erp: Erp;
  highlightedId: string | null;
}) {
  const queue = unmatchedLines(erp.state);
  const [view, setView] = useState<"documents" | "transactions">("documents");

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <section>
        <h3 className="text-lg heading">Payments to match</h3>
        <p className="mt-1 mb-4 text-sm text-ink-soft">
          Suggestions come with a reason. You make the decision.
        </p>
        {queue.length === 0 ? (
          <p className="border-y border-line py-8 text-ink-soft">
            The queue is empty. Every payment has a document.
          </p>
        ) : (
          <ul>
            {queue.map((line) => (
              <ReviewItem key={line.id} line={line} erp={erp} />
            ))}
          </ul>
        )}
      </section>
      <section>
        <Segmented
          label="Records"
          className="mb-6"
          value={view}
          onChange={setView}
          options={[
            { value: "documents", label: "Documents" },
            { value: "transactions", label: "Bank transactions" },
          ]}
        />
        <div className={cn(view !== "documents" && "hidden")}>
          <InvoiceTable erp={erp} highlightedId={highlightedId} />
        </div>
        <div className={cn(view !== "transactions" && "hidden")}>
          <TransactionTable erp={erp} />
        </div>
      </section>
    </div>
  );
}
