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
  for (const { isPositive, score } of cases) {
    const isFlagged = score >= threshold;
    if (isPositive && isFlagged) matrix.truePositives += 1;
    else if (isPositive) matrix.falseNegatives += 1;
    else if (isFlagged) matrix.falsePositives += 1;
    else matrix.trueNegatives += 1;
  }
  return matrix;
}

export function sensitivityOf(matrix: ConfusionMatrix): number {
  return matrix.truePositives / (matrix.truePositives + matrix.falseNegatives);
}

export function specificityOf(matrix: ConfusionMatrix): number {
  return matrix.trueNegatives / (matrix.trueNegatives + matrix.falsePositives);
}
