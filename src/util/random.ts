/**
 * Deterministic pseudo random numbers.
 *
 * Scenes (stars, particles, ...) are generated from a seed derived from the
 * username, so re-running the generator with unchanged data produces
 * byte-identical SVGs and therefore no noisy commits.
 */

export type Random = () => number;

/** FNV-1a 32-bit hash. */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Mulberry32 PRNG. */
export function createRandom(seed: number | string): Random {
  let a = typeof seed === 'string' ? hashString(seed) : seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rand: Random, min: number, max: number): number {
  return min + rand() * (max - min);
}

export function pick<T>(rand: Random, items: readonly T[]): T {
  const item = items[Math.floor(rand() * items.length)];
  if (item === undefined) throw new Error('pick() called with an empty array');
  return item;
}

/** Rounds to a fixed number of decimals to keep SVG output compact. */
export function r(n: number, digits = 1): string {
  const f = 10 ** digits;
  return String(Math.round(n * f) / f);
}
