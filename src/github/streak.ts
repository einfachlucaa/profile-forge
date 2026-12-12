import type { ContributionDay } from './types.js';

/**
 * Computes the current and longest daily contribution streak.
 * A streak is still "current" when today has no contributions yet but
 * yesterday had (the day is not over).
 */
export function computeStreak(days: ContributionDay[]): { current: number; longest: number } {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  let longest = 0;
  let run = 0;
  for (const day of sorted) {
    run = day.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let current = 0;
  for (let i = sorted.length - 1; i >= 0; i--) {
    const day = sorted[i];
    if (!day) break;
    if (day.count > 0) current++;
    else if (i === sorted.length - 1) continue;
    else break;
  }
  return { current, longest };
}
