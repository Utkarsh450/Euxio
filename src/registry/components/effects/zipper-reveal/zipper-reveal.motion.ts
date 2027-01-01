/** Up to here a pull stays where you leave it. After it, the zipper opens by itself. */
export const ENOUGH = 0.8;

/** How far each side is from the middle at a height, as a part of half the width. All go from 0 to 1. */
export function gapAt(pull: number, open: number, height: number): number {
  const above = Math.max(0, pull - height);
  // Round where the slider is, then almost straight.
  const parted = (above * above) / (above + 0.16);
  return Math.min(1.2, parted * (0.55 + 0.35 * pull) + open * 1.2);
}

/** Moves softly to a goal, without passing it. Returns the new place. */
export function ease(from: number, goal: number, speed: number, seconds: number): number {
  const next = from + (goal - from) * (1 - Math.exp(-speed * seconds));
  return Math.abs(goal - next) < 0.0008 ? goal : next;
}

/** Where a pull ends up when it is let go. */
export const settle = (pull: number) => (pull > ENOUGH ? 1 : Math.max(0, pull));
