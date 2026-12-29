import type { TargetAndTransition } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';

/** Seconds between two letters, and for one letter to reach the bin. */
const GAP = 0.055;
const FLIGHT = 0.34;

/** Seconds until the last letter is swallowed. */
export const mealTime = (letters: number) => FLIGHT + GAP * Math.max(0, letters - 1);

/** A letter hops up and into the bin, `distance` pixels to its left. */
export function letterMotion(
  eating: boolean,
  index: number,
  distance: number,
  still: boolean,
): TargetAndTransition {
  if (still) return { opacity: eating ? 0 : 1, transition: instant };
  if (!eating) {
    return {
      x: 0,
      y: 0,
      scale: 1,
      rotate: 0,
      opacity: 1,
      transition: { ...spring, delay: index * 0.025 },
    };
  }
  return {
    x: -distance,
    // From wherever it is now, over the edge, and down.
    y: [null, -15, -3],
    scale: [null, 0.95, 0.35],
    rotate: -50,
    opacity: [null, 1, 0],
    transition: { duration: FLIGHT, delay: index * GAP, ease: 'easeIn', times: [0, 0.6, 1] },
  };
}
