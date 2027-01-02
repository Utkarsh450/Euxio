/** How many moments of sound the edge remembers. */
export const PAST = 64;
/** Seconds between two of them. */
export const MOMENT = 1 / 60;

/**
 * Keeps the last second of sound. The newest is first: that is what you hear at the place where the
 * sound begins, and the older ones have already run further along the edge.
 */
export function createEcho() {
  const past = new Float32Array(PAST);
  let owed = 0;
  let now = 0;
  return {
    past,
    /** Loudness jumps up quickly, and dies away slowly, as in a room. */
    hear(loud: number, seconds: number) {
      const goal = Math.max(0, Math.min(1, loud));
      now += (goal - now) * (1 - Math.exp(-seconds * (goal > now ? 34 : 9)));
      owed += seconds / MOMENT;
      const moments = Math.min(PAST, Math.floor(owed));
      owed -= Math.floor(owed);
      if (moments === 0) return;
      past.copyWithin(moments, 0);
      past.fill(now, 0, moments);
    },
    get isQuiet() {
      return now < 0.004 && past.every((one) => one < 0.004);
    },
  };
}
