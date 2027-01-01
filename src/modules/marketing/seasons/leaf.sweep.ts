import type { Pile } from './seasons.material';
import type { Gust } from './leaf.wind';
import { distanceToGust } from './leaf.wind';
import { tossLeaves } from './leaf.toss';

/** Pixels around the pointer that are swept. */
const BROOM = 26;
/** A slower pointer only stirs the leaves. */
const SLOWEST = 700;

/** Takes the leaves near the pointer off the pile, and gives back how high they lay. */
export function sweep(pile: Pile, gust: Gust): number {
  if (Math.hypot(gust.vx, gust.vy) < SLOWEST) return 0;
  const { heights, limits } = pile.heap;
  const from = Math.floor((Math.min(gust.fromX, gust.x) - BROOM - pile.left) / pile.column);
  const to = Math.ceil((Math.max(gust.fromX, gust.x) + BROOM - pile.left) / pile.column);
  let taken = 0;
  for (let at = Math.max(0, from); at < Math.min(heights.length, to); at += 1) {
    const height = heights[at] ?? 0;
    const near =
      1 -
      distanceToGust(pile.left + at * pile.column, pile.edge - height * pile.step, gust) / BROOM;
    if (near <= 0) continue;
    const left = Math.min(height, Math.max((limits[at] ?? 0) * pile.rest, height - near * 5));
    heights[at] = left;
    taken += (height - left) * pile.column;
  }
  return taken;
}

/** Sweeps a pile and lets some of its leaves fly up. True if it looks different now. */
export function sweepUp(pile: Pile, gust: Gust, random: () => number): boolean {
  const taken = sweep(pile, gust);
  if (taken < 0.5) return false;
  const count = Math.min(3, Math.floor(taken / 45 + random()));
  if (count > 0) {
    tossLeaves({
      x: gust.x,
      y: pile.edge - 6,
      vx: gust.vx * 0.22,
      vy: -150 - Math.abs(gust.vx) * 0.08,
      count,
    });
  }
  return true;
}
