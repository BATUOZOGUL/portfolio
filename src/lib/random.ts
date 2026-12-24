/**
 * Small seeded generator (mulberry32). Synthetic data has to be identical on the
 * server, in the browser and in tests, so Math.random is not an option.
 */
export function createRandom(seed: number) {
  let state = seed >>> 0;

  function next(): number {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  }

  return {
    next,
    integer: (min: number, max: number) =>
      min + Math.floor(next() * (max - min + 1)),
    pick: <Item>(items: readonly Item[]): Item =>
      items[Math.floor(next() * items.length)],
  };
}
