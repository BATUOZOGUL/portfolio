import { daysBetween, formatDate, type IsoDate } from "@/lib/dates";
import { formatEuro, sumCents, type Cents } from "@/lib/money";

/**
 * An unpaid document. `openAmount` is signed by its effect on the bank account:
 * a sales invoice brings money in (positive), a purchase invoice takes money out
 * (negative) and a supplier credit note brings money back (positive).
 */
export interface OpenItem {
  id: string;
  reference: string;
  party: string;
  issuedOn: IsoDate;
  openAmount: Cents;
}

export interface Settlement {
  provider: string;
  fee: Cents;
  references: string[];
}

export interface BankLine {
  id: string;
  bookedOn: IsoDate;
  amount: Cents;
  description: string;
  /** Present when the line is a payout from a payment provider. */
  settlement?: Settlement;
}

export type MatchKind =
  "exact" | "partial" | "combined" | "credit-note" | "settlement" | "mismatch";

export type MatchStrength = "strong" | "likely" | "weak";

export interface Signal {
  label: string;
  outcome: "match" | "partial" | "mismatch";
  detail: string;
}

export interface Allocation {
  itemId: string;
  amount: Cents;
}

export interface MatchSuggestion {
  /** Stable identity, so that a rejected suggestion stays rejected. */
  key: string;
  kind: MatchKind;
  strength: MatchStrength;
  signals: Signal[];
  allocations: Allocation[];
  /** Provider fee booked next to the allocations of a settlement. */
  fee: Cents;
  /** What stays unexplained when the suggestion is accepted as it is. */
  difference: Cents;
}

const MAX_COMBINED_ITEMS = 3;
const USUAL_PAYMENT_DAYS = 45;
const DUPLICATE_WINDOW_DAYS = 5;
const STRENGTH_ORDER: MatchStrength[] = ["strong", "likely", "weak"];

function normalise(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function mentionsReference(line: BankLine, item: OpenItem): boolean {
  return normalise(line.description).includes(normalise(item.reference));
}

/** True when the distinctive first word of the party name is in the description. */
export function mentionsParty(line: BankLine, item: OpenItem): boolean {
  const [distinctiveWord] = item.party.split(" ");
  return normalise(line.description).includes(normalise(distinctiveWord));
}

function referenceSignal(found: boolean, reference: string): Signal {
  return {
    label: "Invoice reference",
    outcome: found ? "match" : "mismatch",
    detail: found
      ? `${reference} is in the payment description`
      : `${reference} is not mentioned`,
  };
}

function partySignal(found: boolean, party: string): Signal {
  return {
    label: "Name",
    outcome: found ? "match" : "mismatch",
    detail: found ? `Description names ${party}` : `${party} is not named`,
  };
}

function dateSignal(line: BankLine, item: OpenItem): Signal {
  const days = daysBetween(item.issuedOn, line.bookedOn);
  if (days < 0) {
    return {
      label: "Date",
      outcome: "mismatch",
      detail: `Paid before the document date, ${formatDate(item.issuedOn)}`,
    };
  }
  return {
    label: "Date",
    outcome: days <= USUAL_PAYMENT_DAYS ? "match" : "partial",
    detail: `${days} ${days === 1 ? "day" : "days"} after the document date`,
  };
}

function amountSignal(paid: Cents, open: Cents): Signal {
  if (paid === open) {
    return {
      label: "Amount",
      outcome: "match",
      detail: `${formatEuro(paid)} equals the open amount`,
    };
  }
  const isPartial =
    Math.sign(paid) === Math.sign(open) && Math.abs(paid) < Math.abs(open);
  return {
    label: "Amount",
    outcome: isPartial ? "partial" : "mismatch",
    detail: isPartial
      ? `${formatEuro(Math.abs(open - paid))} would stay open`
      : `Differs by ${formatEuro(Math.abs(paid - open))}`,
  };
}

function suggestSingle(line: BankLine, item: OpenItem): MatchSuggestion | null {
  if (Math.sign(line.amount) !== Math.sign(item.openAmount)) return null;

  const hasReference = mentionsReference(line, item);
  const hasParty = mentionsParty(line, item);
  const isExact = line.amount === item.openAmount;
  const isPartial = Math.abs(line.amount) < Math.abs(item.openAmount);
  if (!isExact && !hasReference) return null;

  let strength: MatchStrength = "weak";
  if (isExact && hasReference) strength = "strong";
  else if ((isExact && hasParty) || (isPartial && hasReference))
    strength = "likely";

  // An overpayment never books more than the invoice still has open.
  const allocated =
    Math.abs(line.amount) > Math.abs(item.openAmount)
      ? item.openAmount
      : line.amount;

  return {
    key: `single:${item.id}`,
    kind: isExact ? "exact" : isPartial ? "partial" : "mismatch",
    strength,
    signals: [
      amountSignal(line.amount, item.openAmount),
      referenceSignal(hasReference, item.reference),
      partySignal(hasParty, item.party),
      dateSignal(line, item),
    ],
    allocations: [{ itemId: item.id, amount: allocated }],
    fee: 0,
    difference: line.amount - allocated,
  };
}

function combinations<Item>(items: Item[], size: number): Item[][] {
  if (size === 0) return [[]];
  return items.flatMap((item, index) =>
    combinations(items.slice(index + 1), size - 1).map((rest) => [
      item,
      ...rest,
    ]),
  );
}

/** Several documents of one party that together explain the payment. */
function suggestCombined(line: BankLine, items: OpenItem[]): MatchSuggestion[] {
  const candidates = items.filter((item) => mentionsParty(line, item));
  const suggestions: MatchSuggestion[] = [];

  for (let size = 2; size <= MAX_COMBINED_ITEMS; size += 1) {
    for (const group of combinations(candidates, size)) {
      const hasOneParty = group.every((item) => item.party === group[0].party);
      const total = sumCents(group.map((item) => item.openAmount));
      if (!hasOneParty || total !== line.amount) continue;

      const includesCredit = group.some(
        (item) => Math.sign(item.openAmount) !== Math.sign(line.amount),
      );
      const mentioned = group.filter((item) => mentionsReference(line, item));
      suggestions.push({
        key: `combined:${group.map((item) => item.id).join("+")}`,
        kind: includesCredit ? "credit-note" : "combined",
        strength: mentioned.length > 0 ? "strong" : "likely",
        signals: [
          {
            label: "Amount",
            outcome: "match",
            detail: `${group.length} documents add up to ${formatEuro(line.amount)}`,
          },
          {
            label: "Invoice reference",
            outcome:
              mentioned.length === group.length
                ? "match"
                : mentioned.length > 0
                  ? "partial"
                  : "mismatch",
            detail: `${mentioned.length} of ${group.length} references are mentioned`,
          },
          partySignal(true, group[0].party),
          dateSignal(
            line,
            group.reduce((latest, item) =>
              item.issuedOn > latest.issuedOn ? item : latest,
            ),
          ),
        ],
        allocations: group.map((item) => ({
          itemId: item.id,
          amount: item.openAmount,
        })),
        fee: 0,
        difference: 0,
      });
    }
  }
  return suggestions;
}

/** A provider payout: the customer payments it covers, minus the provider fee. */
function suggestSettlement(
  line: BankLine,
  items: OpenItem[],
): MatchSuggestion | null {
  if (!line.settlement) return null;
  const { provider, fee, references } = line.settlement;
  const covered = items.filter((item) => references.includes(item.reference));
  if (covered.length === 0) return null;

  const gross = sumCents(covered.map((item) => item.openAmount));
  const difference = line.amount - (gross - fee);
  const isComplete = covered.length === references.length;

  return {
    key: `settlement:${line.id}`,
    kind: "settlement",
    strength: isComplete && difference === 0 ? "strong" : "weak",
    signals: [
      {
        label: "Amount",
        outcome: difference === 0 ? "match" : "mismatch",
        detail: `${formatEuro(gross)} received minus ${formatEuro(fee)} fee is ${formatEuro(gross - fee)}`,
      },
      {
        label: "Settlement report",
        outcome: isComplete ? "match" : "partial",
        detail: `${covered.length} of ${references.length} references are open`,
      },
      {
        label: "Name",
        outcome: "match",
        detail: `Payout by ${provider}`,
      },
    ],
    allocations: covered.map((item) => ({
      itemId: item.id,
      amount: item.openAmount,
    })),
    fee,
    difference,
  };
}

/** All plausible explanations for a bank line, strongest first. */
export function suggestMatches(
  line: BankLine,
  openItems: readonly OpenItem[],
): MatchSuggestion[] {
  const items = openItems.filter((item) => item.openAmount !== 0);
  const settlement = suggestSettlement(line, items);
  if (settlement) return [settlement];

  const singles = items
    .map((item) => suggestSingle(line, item))
    .filter((suggestion) => suggestion !== null);

  return [...singles, ...suggestCombined(line, items)].sort(
    (first, second) =>
      STRENGTH_ORDER.indexOf(first.strength) -
        STRENGTH_ORDER.indexOf(second.strength) ||
      countMatches(second) - countMatches(first),
  );
}

function countMatches(suggestion: MatchSuggestion): number {
  return suggestion.signals.filter((signal) => signal.outcome === "match")
    .length;
}

/**
 * Two or more equally good explanations. The software must not choose here:
 * picking either one would be a guess.
 */
export function isAmbiguous(suggestions: readonly MatchSuggestion[]): boolean {
  if (suggestions.length < 2) return false;
  const [first, second] = suggestions;
  return (
    first.strength !== "strong" &&
    first.strength === second.strength &&
    countMatches(first) === countMatches(second)
  );
}

/** An earlier line with the same amount and description within a few days. */
export function findPossibleDuplicate(
  line: BankLine,
  lines: readonly BankLine[],
): BankLine | null {
  return (
    lines.find((other) => {
      const days = daysBetween(other.bookedOn, line.bookedOn);
      const isEarlier = days > 0 || (days === 0 && other.id < line.id);
      return (
        other.id !== line.id &&
        isEarlier &&
        days <= DUPLICATE_WINDOW_DAYS &&
        other.amount === line.amount &&
        normalise(other.description) === normalise(line.description)
      );
    }) ?? null
  );
}
