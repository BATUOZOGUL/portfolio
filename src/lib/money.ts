/**
 * Money is stored as an integer number of cents. Floating point euros are never
 * used for arithmetic: 0.1 + 0.2 is not 0.3, and an invoice check has to be exact.
 */
export type Cents = number;

const euroFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});

const compactEuroFormatter = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatEuro(cents: Cents): string {
  return euroFormatter.format(cents / 100);
}

export function formatEuroCompact(cents: Cents): string {
  return compactEuroFormatter.format(cents / 100);
}

/** Plain "1250.00" representation, used as the value of editable fields. */
export function toDecimalString(cents: Cents): string {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const euros = Math.floor(absolute / 100);
  const remainder = String(absolute % 100).padStart(2, "0");
  return `${sign}${euros}.${remainder}`;
}

/**
 * Parses what a person types into cents without passing through a float.
 * Accepts both "1,250.00" and the Dutch "1.250,00". Returns null when the text
 * is not an unambiguous amount.
 */
export function parseEuro(input: string): Cents | null {
  const text = input.replace(/[€\s]/g, "");
  if (!/^-?\d[\d.,]*$/.test(text)) return null;

  const isNegative = text.startsWith("-");
  const digits = isNegative ? text.slice(1) : text;
  const lastSeparator = Math.max(
    digits.lastIndexOf("."),
    digits.lastIndexOf(","),
  );

  let whole = digits;
  let fraction = "";
  if (lastSeparator !== -1) {
    const tail = digits.slice(lastSeparator + 1);
    // "1.250" is a grouped thousand; "1.25" and "1.2" are decimals.
    if (tail.length !== 3) {
      whole = digits.slice(0, lastSeparator);
      fraction = tail;
    }
  }

  if (fraction.length > 2) return null;
  if (!/^\d+$/.test(whole) && !/^\d{1,3}([.,]\d{3})+$/.test(whole)) return null;

  const cents =
    Number(whole.replace(/[.,]/g, "")) * 100 +
    Number(fraction.padEnd(2, "0") || "0");
  return isNegative ? -cents : cents;
}

export function sumCents(amounts: readonly Cents[]): Cents {
  return amounts.reduce((total, amount) => total + amount, 0);
}

/** Percentage of an amount, rounded half away from zero to a whole cent. */
export function percentageOf(amount: Cents, percentage: number): Cents {
  const basisPoints = Math.round(percentage * 100);
  const product = Math.abs(amount) * basisPoints;
  const rounded = Math.floor((product + 5_000) / 10_000);
  return amount < 0 ? -rounded : rounded;
}
