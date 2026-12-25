"use client";

import { RotateCcw } from "lucide-react";
import { type ReactNode, useReducer, useState } from "react";
import { SignalList } from "@/components/signal-list";
import { Button } from "@/components/ui/button";
import { DemoFrame } from "@/components/ui/demo-frame";
import { Status, type Tone } from "@/components/ui/status";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/dates";
import { formatEuro } from "@/lib/money";
import { BANK_LINES, OPEN_ITEMS } from "@/lib/reconciliation/data";
import {
  createLedger,
  ledgerReducer,
  type LedgerState,
  openItemsOf,
} from "@/lib/reconciliation/ledger";
import {
  type BankLine,
  findPossibleDuplicate,
  isAmbiguous,
  type MatchKind,
  type MatchStrength,
  type MatchSuggestion,
  type OpenItem,
  suggestMatches,
} from "@/lib/reconciliation/match";
import { SplitEditor } from "./split-editor";

const KIND_TITLES: Record<MatchKind, string> = {
  exact: "One payment, one document",
  partial: "Partial payment",
  combined: "One payment for several documents",
  "credit-note": "Payment reduced by a credit note",
  settlement: "Payout by a payment provider",
  mismatch: "The amount does not fit",
};

const STRENGTHS: Record<MatchStrength, { tone: Tone; text: string }> = {
  strong: { tone: "good", text: "strong evidence" },
  likely: { tone: "info", text: "likely" },
  weak: { tone: "warn", text: "needs a careful look" },
};

function signedEuro(amount: number) {
  return `${amount > 0 ? "+" : ""}${formatEuro(amount)}`;
}

function remainingSuggestions(state: LedgerState, line: BankLine) {
  const rejected = state.rejectedKeys[line.id] ?? [];
  return suggestMatches(line, openItemsOf(state)).filter(
    ({ key }) => !rejected.includes(key),
  );
}

function lineStatus(
  state: LedgerState,
  line: BankLine,
): { tone: Tone; text: string } {
  const decision = state.decisions[line.id];
  if (decision?.type === "matched") {
    return decision.difference === 0
      ? { tone: "good", text: "matched" }
      : { tone: "warn", text: "matched, difference noted" };
  }
  if (decision) return { tone: "neutral", text: "set aside" };
  if (findPossibleDuplicate(line, state.lines)) {
    return { tone: "bad", text: "possible duplicate" };
  }
  const suggestions = remainingSuggestions(state, line);
  if (suggestions.length === 0) return { tone: "warn", text: "manual review" };
  if (isAmbiguous(suggestions)) return { tone: "warn", text: "ambiguous" };
  if (suggestions[0].kind === "mismatch") {
    return { tone: "warn", text: "amount differs" };
  }
  return { tone: "info", text: "suggestion ready" };
}

function SuggestionView({
  suggestion,
  items,
  onAccept,
  onReject,
}: {
  suggestion: MatchSuggestion;
  items: readonly OpenItem[];
  onAccept: () => void;
  onReject: () => void;
}) {
  const { tone, text } = STRENGTHS[suggestion.strength];
  return (
    <article className="rounded-control border border-line p-4 md:p-5">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="heading">{KIND_TITLES[suggestion.kind]}</h4>
        <Status tone={tone}>{text}</Status>
      </header>
      <table className="mt-3 w-full text-left text-[0.9375rem]">
        <thead className="sr-only">
          <tr>
            <th>Document</th>
            <th>Amount to allocate</th>
          </tr>
        </thead>
        <tbody>
          {suggestion.allocations.map(({ itemId, amount }) => {
            const item = items.find(({ id }) => id === itemId);
            return (
              <tr key={itemId}>
                <td className="py-1">
                  {item?.reference}
                  <span className="text-ink-soft">, {item?.party}</span>
                </td>
                <td className="py-1 text-right tabular-nums">
                  {signedEuro(amount)}
                </td>
              </tr>
            );
          })}
          {suggestion.fee > 0 ? (
            <tr>
              <td className="py-1 text-ink-soft">
                Provider fee, booked as a cost
              </td>
              <td className="py-1 text-right tabular-nums">
                {signedEuro(-suggestion.fee)}
              </td>
            </tr>
          ) : null}
          {suggestion.difference !== 0 ? (
            <tr>
              <td className="py-1 text-warn">Unexplained difference</td>
              <td className="py-1 text-right text-warn tabular-nums">
                {signedEuro(suggestion.difference)}
              </td>
            </tr>
          ) : null}
        </tbody>
      </table>
      <div className="mt-4">
        <SignalList signals={suggestion.signals} />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button size="small" onClick={onAccept}>
          {suggestion.difference === 0
            ? "Accept match"
            : "Accept with difference"}
        </Button>
        <Button size="small" variant="secondary" onClick={onReject}>
          Reject
        </Button>
      </div>
    </article>
  );
}

/** Says which fact is missing, instead of only that something is wrong. */
function Resolution({ children }: { children: ReactNode }) {
  return (
    <span className="mt-1 block text-sm text-ink-soft">
      What would resolve this: {children}.
    </span>
  );
}

export function ReconciliationDemo() {
  const [state, dispatch] = useReducer(
    ledgerReducer,
    createLedger(OPEN_ITEMS, BANK_LINES),
  );
  const [selectedId, setSelectedId] = useState(BANK_LINES[0].id);
  const [isSplitting, setIsSplitting] = useState(false);

  const line =
    state.lines.find(({ id }) => id === selectedId) ?? state.lines[0];
  const items = openItemsOf(state);
  const decision = state.decisions[line.id];
  const suggestions = remainingSuggestions(state, line);
  const duplicate = findPossibleDuplicate(line, state.lines);
  const decidedCount = Object.keys(state.decisions).length;

  function select(id: string) {
    setSelectedId(id);
    setIsSplitting(false);
  }

  function reset() {
    dispatch({ type: "reset" });
    select(BANK_LINES[0].id);
  }

  return (
    <DemoFrame
      title="Reconciliation queue"
      notice="Simulated demonstration. All payments, companies and documents are fictional."
      actions={
        <Button variant="secondary" size="small" onClick={reset}>
          <RotateCcw size={15} aria-hidden /> Reset demo
        </Button>
      }
    >
      <div className="grid lg:grid-cols-[23rem_1fr]">
        <div className="border-line max-lg:border-b lg:border-r">
          <p
            className="px-4 pt-4 pb-2 text-sm text-ink-soft md:px-5"
            aria-live="polite"
          >
            {decidedCount} of {state.lines.length} bank lines handled
          </p>
          <ul className="max-lg:max-h-80 max-lg:overflow-y-auto">
            {state.lines.map((candidate) => {
              const { tone, text } = lineStatus(state, candidate);
              const isSelected = candidate.id === line.id;
              return (
                <li key={candidate.id}>
                  <button
                    type="button"
                    aria-current={isSelected || undefined}
                    onClick={() => select(candidate.id)}
                    className={cn(
                      "grid w-full grid-cols-[minmax(0,1fr)] gap-1 border-t border-line px-4 py-3 text-left -outline-offset-2 transition-colors md:px-5",
                      isSelected
                        ? "bg-surface-hover"
                        : "hover:bg-surface-hover/60",
                    )}
                  >
                    <span className="flex justify-between gap-3">
                      <span className="truncate">{candidate.description}</span>
                      <span className="font-medium whitespace-nowrap tabular-nums">
                        {signedEuro(candidate.amount)}
                      </span>
                    </span>
                    <span className="flex justify-between gap-3 text-ink-soft">
                      <span className="text-sm">
                        {formatDate(candidate.bookedOn)}
                      </span>
                      <Status tone={tone}>{text}</Status>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="min-h-[36rem] p-4 md:p-6">
          <header className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h3 className="text-xl heading">{line.description}</h3>
            <p className="text-xl heading tabular-nums">
              {signedEuro(line.amount)}
            </p>
          </header>
          <p className="text-sm text-ink-soft">
            {line.amount > 0 ? "Incoming" : "Outgoing"},{" "}
            {formatDate(line.bookedOn)}
          </p>

          <div className="mt-5 grid gap-4">
            {decision ? (
              <div className="rounded-control border border-line p-5">
                <Status tone={decision.type === "matched" ? "good" : "neutral"}>
                  {decision.type === "matched" ? "matched" : decision.reason}
                </Status>
                {decision.type === "matched" ? (
                  <ul className="mt-3 grid gap-1.5 text-[0.9375rem]">
                    {decision.allocations.map(({ itemId, amount }) => {
                      const item = items.find(({ id }) => id === itemId);
                      return (
                        <li key={itemId} className="flex justify-between gap-4">
                          <span>
                            {item?.reference}
                            <span className="text-ink-soft">
                              {item?.openAmount === 0
                                ? ", now settled"
                                : `, ${formatEuro(Math.abs(item?.openAmount ?? 0))} still open`}
                            </span>
                          </span>
                          <span className="tabular-nums">
                            {signedEuro(amount)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
                <Button
                  variant="secondary"
                  size="small"
                  className="mt-4"
                  onClick={() => dispatch({ type: "undo", lineId: line.id })}
                >
                  Undo decision
                </Button>
              </div>
            ) : isSplitting ? (
              <SplitEditor
                key={line.id}
                line={line}
                items={items}
                onCancel={() => setIsSplitting(false)}
                onSave={(allocations) => {
                  dispatch({ type: "allocate", lineId: line.id, allocations });
                  setIsSplitting(false);
                }}
              />
            ) : (
              <>
                {duplicate ? (
                  <p className="border-l-2 border-bad pl-4">
                    An identical payment was booked on{" "}
                    {formatDate(duplicate.bookedOn)}. Check whether the customer
                    paid twice before you match this one.
                    <Resolution>
                      a look at the bank statement or a call to the customer
                    </Resolution>
                  </p>
                ) : null}
                {isAmbiguous(suggestions) ? (
                  <p className="border-l-2 border-warn pl-4">
                    These documents fit equally well. The software does not
                    choose, because either choice would be a guess.
                    <Resolution>
                      an invoice number, or the name on the bank account
                    </Resolution>
                  </p>
                ) : null}
                {suggestions[0]?.kind === "mismatch" ? (
                  <p className="border-l-2 border-warn pl-4">
                    The document is named, but the amount is different.
                    <Resolution>
                      a check for swapped digits, or a note from the other
                      company
                    </Resolution>
                  </p>
                ) : null}
                {suggestions.length === 0 ? (
                  <p className="text-ink-soft">
                    No open document explains this payment. The search covers
                    single documents and up to three of the same company. Assign
                    it by hand, or set it aside with a reason.
                    <Resolution>
                      the missing invoice, or a rule for costs without one
                    </Resolution>
                  </p>
                ) : null}
                {suggestions.slice(0, 3).map((suggestion) => (
                  <SuggestionView
                    key={suggestion.key}
                    suggestion={suggestion}
                    items={items}
                    onAccept={() =>
                      dispatch({ type: "accept", lineId: line.id, suggestion })
                    }
                    onReject={() =>
                      dispatch({ type: "reject", lineId: line.id, suggestion })
                    }
                  />
                ))}
                <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => setIsSplitting(true)}
                  >
                    Choose or split by hand
                  </Button>
                  <Button
                    variant="quiet"
                    size="small"
                    onClick={() =>
                      dispatch({
                        type: "write-off",
                        lineId: line.id,
                        reason: duplicate
                          ? "Duplicate, to be refunded"
                          : "Booked without a document",
                      })
                    }
                  >
                    {duplicate
                      ? "Mark as duplicate"
                      : "Book without a document"}
                  </Button>
                </div>
              </>
            )}
          </div>

          <section className="mt-8 border-t border-line pt-4">
            <h3 className="heading">Decision log</h3>
            {state.log.length === 0 ? (
              <p className="mt-1 text-sm text-ink-soft">
                Every decision is recorded here, including the ones you undo.
              </p>
            ) : (
              <ol
                className="mt-2 grid max-h-44 gap-1 overflow-y-auto text-sm"
                tabIndex={0}
                aria-label="Decision log"
              >
                {state.log.map((entry) => (
                  <li key={entry.id} className="grid grid-cols-[2rem_1fr]">
                    <span className="text-ink-soft tabular-nums">
                      {entry.id}
                    </span>
                    <span>
                      {entry.text}
                      <span className="text-ink-soft">
                        ,{" "}
                        {
                          state.lines.find(({ id }) => id === entry.lineId)
                            ?.description
                        }
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>
    </DemoFrame>
  );
}
