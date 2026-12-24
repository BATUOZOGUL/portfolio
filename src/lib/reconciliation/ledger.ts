import { formatEuro, sumCents, type Cents } from "@/lib/money";
import type { Allocation, BankLine, MatchSuggestion, OpenItem } from "./match";

export type Decision =
  | {
      type: "matched";
      allocations: Allocation[];
      fee: Cents;
      difference: Cents;
    }
  | { type: "written-off"; reason: string };

export interface LogEntry {
  id: number;
  lineId: string;
  text: string;
}

export interface LedgerState {
  items: readonly OpenItem[];
  lines: readonly BankLine[];
  decisions: Readonly<Record<string, Decision>>;
  rejectedKeys: Readonly<Record<string, readonly string[]>>;
  log: readonly LogEntry[];
}

export type LedgerAction =
  | { type: "accept"; lineId: string; suggestion: MatchSuggestion }
  | { type: "allocate"; lineId: string; allocations: Allocation[] }
  | { type: "reject"; lineId: string; suggestion: MatchSuggestion }
  | { type: "write-off"; lineId: string; reason: string }
  | { type: "undo"; lineId: string }
  | { type: "reset" };

export function createLedger(
  items: readonly OpenItem[],
  lines: readonly BankLine[],
): LedgerState {
  return { items, lines, decisions: {}, rejectedKeys: {}, log: [] };
}

/** Items with their remaining amount after every accepted allocation. */
export function openItemsOf(state: LedgerState): OpenItem[] {
  const allocations = Object.values(state.decisions).flatMap((decision) =>
    decision.type === "matched" ? decision.allocations : [],
  );
  return state.items.map((item) => ({
    ...item,
    openAmount:
      item.openAmount -
      sumCents(
        allocations
          .filter((allocation) => allocation.itemId === item.id)
          .map((allocation) => allocation.amount),
      ),
  }));
}

/**
 * Explains why a manual allocation cannot be booked, or returns null when it can.
 * The parts have to add up to the payment and may not exceed what is open.
 */
export function findAllocationProblem(
  line: BankLine,
  allocations: readonly Allocation[],
  openItems: readonly OpenItem[],
): string | null {
  if (allocations.length === 0) return "Choose at least one document.";

  for (const { itemId, amount } of allocations) {
    const item = openItems.find((candidate) => candidate.id === itemId);
    if (!item) return "One of the documents no longer exists.";
    if (amount === 0) return `Enter an amount for ${item.reference}.`;
    const hasWrongSign = Math.sign(amount) !== Math.sign(item.openAmount);
    if (hasWrongSign || Math.abs(amount) > Math.abs(item.openAmount)) {
      return `${item.reference} has only ${formatEuro(Math.abs(item.openAmount))} open.`;
    }
  }

  const rest = line.amount - sumCents(allocations.map(({ amount }) => amount));
  if (rest !== 0) {
    return `The parts differ from the payment by ${formatEuro(Math.abs(rest))}.`;
  }
  return null;
}

function describe(state: LedgerState, allocations: readonly Allocation[]) {
  return allocations
    .map(({ itemId }) => state.items.find((item) => item.id === itemId))
    .map((item) => item?.reference ?? "unknown")
    .join(", ");
}

function withLog(state: LedgerState, lineId: string, text: string) {
  return {
    ...state,
    log: [{ id: state.log.length + 1, lineId, text }, ...state.log],
  };
}

export function ledgerReducer(
  state: LedgerState,
  action: LedgerAction,
): LedgerState {
  switch (action.type) {
    case "accept": {
      const { allocations, fee, difference } = action.suggestion;
      return withLog(
        {
          ...state,
          decisions: {
            ...state.decisions,
            [action.lineId]: { type: "matched", allocations, fee, difference },
          },
        },
        action.lineId,
        `Matched to ${describe(state, allocations)}`,
      );
    }
    case "allocate": {
      const line = state.lines.find(({ id }) => id === action.lineId);
      const problem =
        !line ||
        findAllocationProblem(line, action.allocations, openItemsOf(state));
      if (problem) return state;
      return withLog(
        {
          ...state,
          decisions: {
            ...state.decisions,
            [action.lineId]: {
              type: "matched",
              allocations: action.allocations,
              fee: 0,
              difference: 0,
            },
          },
        },
        action.lineId,
        `Allocated by hand to ${describe(state, action.allocations)}`,
      );
    }
    case "reject":
      return withLog(
        {
          ...state,
          rejectedKeys: {
            ...state.rejectedKeys,
            [action.lineId]: [
              ...(state.rejectedKeys[action.lineId] ?? []),
              action.suggestion.key,
            ],
          },
        },
        action.lineId,
        `Rejected ${describe(state, action.suggestion.allocations)}`,
      );
    case "write-off":
      return withLog(
        {
          ...state,
          decisions: {
            ...state.decisions,
            [action.lineId]: { type: "written-off", reason: action.reason },
          },
        },
        action.lineId,
        action.reason,
      );
    case "undo": {
      const decisions = { ...state.decisions };
      delete decisions[action.lineId];
      const rejectedKeys = { ...state.rejectedKeys };
      delete rejectedKeys[action.lineId];
      return withLog(
        { ...state, decisions, rejectedKeys },
        action.lineId,
        "Reopened for review",
      );
    }
    case "reset":
      return createLedger(state.items, state.lines);
  }
}
