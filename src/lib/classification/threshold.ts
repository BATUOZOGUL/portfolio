import { createRandom } from "@/lib/random";

export interface ScoredCase {
  id: number;
  isPositive: boolean;
  /** Invented classifier output between 0 and 1. */
  score: number;
}

/** Forty invented cases with overlapping scores, so that no threshold is perfect. */
export function createScoredCases(): ScoredCase[] {
  const random = createRandom(31);
  return Array.from({ length: 40 }, (_, index) => {
    const isPositive = index % 5 < 2;
    const centre = isPositive ? 0.66 : 0.34;
    const spread = (random.next() + random.next() - 1) * 0.36;
    const score = Math.min(0.98, Math.max(0.02, centre + spread));
    return { id: index, isPositive, score: Math.round(score * 100) / 100 };
  });
}

export interface ConfusionMatrix {
  truePositives: number;
  falseNegatives: number;
  falsePositives: number;
  trueNegatives: number;
}

export type Outcome = keyof ConfusionMatrix;

/** A score equal to the threshold counts as flagged. */
export function outcomeOf(
  { isPositive, score }: ScoredCase,
  threshold: number,
): Outcome {
  const isFlagged = score >= threshold;
  if (isPositive) return isFlagged ? "truePositives" : "falseNegatives";
  return isFlagged ? "falsePositives" : "trueNegatives";
}

export function classify(
  cases: readonly ScoredCase[],
  threshold: number,
): ConfusionMatrix {
  const matrix = {
    truePositives: 0,
    falseNegatives: 0,
    falsePositives: 0,
    trueNegatives: 0,
  };
  for (const scored of cases) matrix[outcomeOf(scored, threshold)] += 1;
  return matrix;
}

/** Null when there is nobody to find, because 0 of 0 is not a percentage. */
export function sensitivityOf(matrix: ConfusionMatrix): number | null {
  const total = matrix.truePositives + matrix.falseNegatives;
  return total === 0 ? null : matrix.truePositives / total;
}

export function specificityOf(matrix: ConfusionMatrix): number | null {
  const total = matrix.trueNegatives + matrix.falsePositives;
  return total === 0 ? null : matrix.trueNegatives / total;
}
