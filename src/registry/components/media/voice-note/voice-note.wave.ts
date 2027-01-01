/** Milliseconds between two bars. */
export const SAMPLE_MS = 110;
/** A new bar takes this long to grow. */
const GROW_MS = 160;

/** What the wave needs to draw one frame. It changes without re-rendering anything. */
export interface LiveLevels {
  levels: readonly number[];
  /** When the newest level was measured, from `performance.now()`. */
  measuredAt: number;
}

/** How far the wave has moved towards the next bar, from 0 to 1. */
export const waveShift = (now: number, measuredAt: number) =>
  Math.min(1, Math.max(0, (now - measuredAt) / SAMPLE_MS));

/** The height of one bar, from 0 to 1. The newest is on the right and grows in. */
export function barLevel({ levels, measuredAt }: LiveLevels, fromRight: number, now: number) {
  const level = levels.at(-1 - fromRight) ?? 0;
  const age = fromRight * SAMPLE_MS + Math.max(0, now - measuredAt);
  const grown = Math.min(1, age / GROW_MS);
  return level * (1 - (1 - grown) ** 3);
}
