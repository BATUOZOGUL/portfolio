type Uniform = () => number;

/** Far enough into the tail that the rest does not matter. */
const TAIL = 1e-9;

/**
 * Cumulative chances of using 0, 1, 2, … pieces in a week. The variance is the
 * mean times `dispersion`: 1 gives a Poisson distribution, a higher value gives
 * the more erratic negative binomial distribution with the same mean.
 */
export function demandDistribution(mean: number, dispersion = 1): number[] {
  if (mean <= 0) return [1];
  const excess = dispersion - 1;
  const isPoisson = excess < 0.01;
  const size = mean / excess;

  let chance = isPoisson ? Math.exp(-mean) : dispersion ** -size;
  let total = chance;
  const cumulative = [total];
  for (let pieces = 0; total < 1 - TAIL && pieces < 10_000; pieces += 1) {
    chance *= isPoisson
      ? mean / (pieces + 1)
      : ((pieces + size) / (pieces + 1)) * (excess / dispersion);
    total += chance;
    cumulative.push(total);
  }
  return cumulative;
}

/** Smallest number of pieces whose cumulative chance reaches the given share. */
export function piecesAt(cumulative: readonly number[], share: number): number {
  let low = 0;
  let high = cumulative.length - 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (cumulative[middle] >= share) high = middle;
    else low = middle + 1;
  }
  return low;
}

/** One random week. Looking it up is much faster than simulating each piece. */
export function sampleDemand(
  cumulative: readonly number[],
  uniform: Uniform,
): number {
  return piecesAt(cumulative, uniform());
}
