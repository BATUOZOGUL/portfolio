import { describe, expect, it } from "vitest";
import {
  formatEuro,
  parseEuro,
  percentageOf,
  sumCents,
  toDecimalString,
} from "./money";

describe("parseEuro", () => {
  it.each([
    ["1250", 125_000],
    ["1,250.00", 125_000],
    ["1.250,00", 125_000],
    ["1.250", 125_000],
    ["1,234,567.89", 123_456_789],
    ["€ 12,5", 1_250],
    ["0.07", 7],
    ["-145.20", -14_520],
  ])("reads %s as %i cents", (input, expected) => {
    expect(parseEuro(input)).toBe(expected);
  });

  it.each(["", "abc", "12.345,6.7", "1.2345", "12-3", "1,25.000,00"])(
    "refuses %j",
    (input) => {
      expect(parseEuro(input)).toBeNull();
    },
  );

  it("round-trips with toDecimalString", () => {
    for (const cents of [0, 5, 99, 100, 123_456, -1, -14_520]) {
      expect(parseEuro(toDecimalString(cents))).toBe(cents);
    }
  });
});

describe("arithmetic", () => {
  it("adds amounts that break floating point", () => {
    expect(sumCents([10, 20])).toBe(30);
    expect(0.1 + 0.2).not.toBe(0.3);
  });

  it("rounds VAT to the nearest cent, symmetrically around zero", () => {
    expect(percentageOf(117_570, 21)).toBe(24_690);
    expect(percentageOf(50, 21)).toBe(11);
    expect(percentageOf(-50, 21)).toBe(-11);
  });

  it("formats euros", () => {
    expect(formatEuro(125_000)).toBe("€1,250.00");
  });
});
