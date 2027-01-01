/** One string that swings. */
export interface Swing {
  /** Where it was let go, from 0 at the top to 1, and how far out it was, in pixels. */
  at: number;
  size: number;
  /** Seconds since. Below 0 it still has to start. */
  time: number;
}

const OVERTONES = 5;
/** Swings in a second. Real strings are much faster, but then nobody sees them. */
const PACE = 5.5;
const FADE = 1.1;

/** How far a held string is out at `along`: a corner under the finger, straight to both ends. */
export function bent(along: number, at: number, size: number): number {
  return size * (along < at ? along / at : (1 - along) / (1 - at));
}

/** The parts of the swing: the string moves in several waves at once, and high ones fade first. */
export function overtonesOf({ at, size, time }: Swing): number[] {
  if (time < 0) return [];
  return Array.from({ length: OVERTONES }, (_, index) => {
    const turn = index + 1;
    const share = (2 * Math.sin(turn * Math.PI * at)) / ((turn * Math.PI) ** 2 * at * (1 - at));
    const fade = Math.exp(-time * FADE * (1 + index * 0.7));
    return size * share * fade * Math.cos(2 * Math.PI * PACE * turn * time);
  });
}

/** How far a swinging string is out at `along`. */
export const swung = (along: number, overtones: readonly number[]) =>
  overtones.reduce((sum, part, index) => sum + part * Math.sin((index + 1) * Math.PI * along), 0);

/** How far it still swings, in pixels. */
export const strengthOf = ({ size, time }: Swing) =>
  time < 0 ? 0 : Math.abs(size) * Math.exp(-time * FADE);

/** Never at the very end, because a string cannot bend there. */
export const holdAt = (along: number) => Math.max(0.06, Math.min(0.94, along));

/** The strings the pointer passed on its way from one place to the next. */
export function passed(from: number, to: number, count: number, width: number): number[] {
  const [low, high] = from < to ? [from, to] : [to, from];
  const found: number[] = [];
  for (let string = 0; string < count; string += 1) {
    const place = placeOf(string, count, width);
    if (place > low && place <= high) found.push(string);
  }
  return found;
}

export const placeOf = (string: number, count: number, width: number) =>
  ((string + 0.5) / count) * width;
