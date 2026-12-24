import { describe, expect, it } from "vitest";
import { formatEuro } from "@/lib/money";
import { BANK_LINES, OPEN_ITEMS } from "./data";
import {
  createLedger,
  findAllocationProblem,
  ledgerReducer,
  openItemsOf,
} from "./ledger";
import { findPossibleDuplicate, isAmbiguous, suggestMatches } from "./match";

function lineOf(id: string) {
  const line = BANK_LINES.find((candidate) => candidate.id === id);
  if (!line) throw new Error(`No bank line ${id}`);
  return line;
}

const suggestionsFor = (id: string) => suggestMatches(lineOf(id), OPEN_ITEMS);

describe("suggestMatches", () => {
  it("finds an exact match and explains it", () => {
    const [best] = suggestionsFor("b01");
    expect(best).toMatchObject({ kind: "exact", strength: "strong" });
    expect(best.signals.every(({ outcome }) => outcome === "match")).toBe(true);
    expect(best.signals.at(-1)?.detail).toContain("2 days");
  });

  it.each([
    ["b02", "partial", "likely"],
    ["b03", "combined", "likely"],
    ["b04", "credit-note", "strong"],
    ["b05", "settlement", "strong"],
    ["b09", "mismatch", "weak"],
  ])("classifies %s as %s (%s)", (id, kind, strength) => {
    expect(suggestionsFor(id)[0]).toMatchObject({ kind, strength });
  });

  it("does not choose between two equally good invoices", () => {
    const suggestions = suggestionsFor("b06");
    expect(suggestions).toHaveLength(2);
    expect(isAmbiguous(suggestions)).toBe(true);
    expect(isAmbiguous(suggestionsFor("b01"))).toBe(false);
  });

  it("suggests nothing for a bank charge", () => {
    expect(suggestionsFor("b10")).toEqual([]);
  });

  it("reports a settlement that does not add up", () => {
    const line = { ...lineOf("b05"), amount: 190_000 };
    const [best] = suggestMatches(line, OPEN_ITEMS);
    expect(best).toMatchObject({ strength: "weak", difference: -2_645 });
  });
});

describe("findPossibleDuplicate", () => {
  it("flags the later of two identical payments only", () => {
    expect(findPossibleDuplicate(lineOf("b08"), BANK_LINES)?.id).toBe("b07");
    expect(findPossibleDuplicate(lineOf("b07"), BANK_LINES)).toBeNull();
  });
});

describe("ledger", () => {
  const ledger = createLedger(OPEN_ITEMS, BANK_LINES);
  const openAmount = (state: typeof ledger, id: string) =>
    openItemsOf(state).find((item) => item.id === id)?.openAmount;

  it("keeps the rest of a partly paid invoice open", () => {
    const next = ledgerReducer(ledger, {
      type: "accept",
      lineId: "b02",
      suggestion: suggestionsFor("b02")[0],
    });
    expect(openAmount(next, "p1")).toBe(-282_000);
  });

  it("never allocates more than was open on an overpayment", () => {
    const next = ledgerReducer(ledger, {
      type: "accept",
      lineId: "b09",
      suggestion: suggestionsFor("b09")[0],
    });
    expect(openAmount(next, "p6")).toBe(0);
    expect(next.decisions.b09).toMatchObject({ difference: -1_800 });
  });

  it("restores the open amount after undo", () => {
    const matched = ledgerReducer(ledger, {
      type: "accept",
      lineId: "b01",
      suggestion: suggestionsFor("b01")[0],
    });
    const undone = ledgerReducer(matched, { type: "undo", lineId: "b01" });
    expect(openAmount(matched, "s1")).toBe(0);
    expect(openAmount(undone, "s1")).toBe(125_000);
    expect(undone.log).toHaveLength(2);
  });

  it("only accepts a split that adds up to the payment", () => {
    const line = lineOf("b03");
    const halves = [
      { itemId: "p2", amount: -84_250 },
      { itemId: "p3", amount: -61_310 },
    ];
    expect(findAllocationProblem(line, halves, OPEN_ITEMS)).toContain(
      formatEuro(72_900),
    );
    expect(
      findAllocationProblem(
        line,
        [...halves, { itemId: "p4", amount: -72_900 }],
        OPEN_ITEMS,
      ),
    ).toBeNull();
    expect(
      findAllocationProblem(
        line,
        [{ itemId: "p2", amount: -218_460 }],
        OPEN_ITEMS,
      ),
    ).toContain("only €842.50 open");
  });

  it("ignores an invalid split instead of booking it", () => {
    const next = ledgerReducer(ledger, {
      type: "allocate",
      lineId: "b03",
      allocations: [{ itemId: "p2", amount: -84_250 }],
    });
    expect(next).toBe(ledger);
  });
});
