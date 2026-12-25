import { describe, expect, it } from "vitest";
import {
  classify,
  createScoredCases,
  outcomeOf,
  sensitivityOf,
  specificityOf,
} from "./threshold";

describe("decision threshold", () => {
  it("flags a score that is equal to the threshold", () => {
    expect(outcomeOf({ id: 1, isPositive: true, score: 0.5 }, 0.5)).toBe(
      "truePositives",
    );
    expect(outcomeOf({ id: 1, isPositive: false, score: 0.5 }, 0.5)).toBe(
      "falsePositives",
    );
    expect(outcomeOf({ id: 1, isPositive: true, score: 0.49 }, 0.5)).toBe(
      "falseNegatives",
    );
  });

  it("counts every case once and trades missed cases for false alarms", () => {
    const cases = createScoredCases();
    const low = classify(cases, 0.2);
    const high = classify(cases, 0.8);
    for (const matrix of [low, high]) {
      const total = Object.values(matrix).reduce((sum, n) => sum + n, 0);
      expect(total).toBe(cases.length);
    }
    expect(low.falseNegatives).toBeLessThan(high.falseNegatives);
    expect(low.falsePositives).toBeGreaterThan(high.falsePositives);
  });

  it("has no percentage for a group without cases", () => {
    const matrix = classify([{ id: 1, isPositive: true, score: 0.9 }], 0.5);
    expect(sensitivityOf(matrix)).toBe(1);
    expect(specificityOf(matrix)).toBeNull();
  });
});
