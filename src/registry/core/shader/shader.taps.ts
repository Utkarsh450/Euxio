/** How many a shader can read at once. The same number is in `shader.program.ts`. */
export const TAPS = 12;
/** Seconds until a tap is forgotten. */
export const TAP_LIFE = 3;

/** Remembers where people touched, and for how long that is ago. */
export function createTaps() {
  /** x, y, seconds since, and strength, for each tap in turn. */
  const list = new Float32Array(TAPS * 4);
  for (let tap = 0; tap < TAPS; tap += 1) list[tap * 4 + 2] = TAP_LIFE;

  /** The place of the one that is missed least: weak, or almost gone. */
  function leastNeeded() {
    let found = 0;
    let least = Infinity;
    for (let tap = 0; tap < TAPS; tap += 1) {
      const left = (TAP_LIFE - (list[tap * 4 + 2] ?? 0)) * (list[tap * 4 + 3] ?? 0);
      if (left < least) {
        least = left;
        found = tap;
      }
    }
    return found;
  }

  return {
    list,
    add(x: number, y: number, strength: number) {
      list.set([x, y, 0, strength], leastNeeded() * 4);
    },
    /** Returns whether any of them can still be seen. */
    age(seconds: number): boolean {
      let alive = false;
      for (let tap = 0; tap < TAPS; tap += 1) {
        const at = tap * 4 + 2;
        const age = Math.min(TAP_LIFE, (list[at] ?? 0) + seconds);
        list[at] = age;
        if (age < TAP_LIFE) alive = true;
      }
      return alive;
    },
  };
}
