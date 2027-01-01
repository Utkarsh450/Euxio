import { comeDown, litterOf, scatter, stir, type LyingLeaf } from './leaf.litter';
import { sweepUp } from './leaf.sweep';
import type { Pile, Touch } from './seasons.material';

/** How far above and below a pile the pointer still reaches it. */
const NEAR = 60;

/**
 * A slow pointer stirs the leaves, a quick one also sweeps some into the air, and a click makes
 * them jump. True if the pile looks different now.
 */
export function playWith(pile: Pile, leaves: LyingLeaf[], { gust, tap, seconds }: Touch): boolean {
  const { heap, left, edge, column, step } = pile;
  const litter = litterOf(heap);
  let isSwept = false;
  if (
    gust &&
    Math.min(gust.y, gust.fromY) < edge + NEAR &&
    Math.max(gust.y, gust.fromY) > edge - NEAR
  ) {
    const here = {
      ...gust,
      x: gust.x - left,
      fromX: gust.fromX - left,
      y: gust.y - edge,
      fromY: gust.fromY - edge,
    };
    stir(litter, leaves, here, Math.random);
    isSwept = sweepUp(pile, gust, Math.random);
  }
  if (tap) scatter(litter, leaves, { x: tap.x - left, y: tap.y - edge }, Math.random);
  if (litter.size === 0) return isSwept;
  const bed = {
    width: heap.heights.length * column,
    heightAt: (x: number) => (heap.heights[Math.floor(x / column)] ?? 0) * step,
  };
  return comeDown(litter, leaves, bed, seconds) || isSwept;
}
