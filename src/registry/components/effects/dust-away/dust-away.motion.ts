export interface Grain {
  /** Where it was, from the top left of the thing. */
  x: number;
  y: number;
  color: string;
  /** Two numbers of its own, from 0 to 1. */
  chance: number;
  other: number;
}

export interface Flight {
  x: number;
  y: number;
  size: number;
  /** How much of it is seen, from 0 to 1. */
  seen: number;
}

/** Seconds until the edge has gone over the whole thing. */
export const SWEEP = 0.62;
/** Seconds one grain flies. */
const LIFE = 0.78;
/** When its place begins to close, and when it is closed. */
const CLOSE_FROM = 0.5;
export const END = 1.55;
const CLOSED = 0.95;
/** How ragged the edge is, as a part of the width. */
export const RAGGED = 0.16;

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const soft = (part: number) => {
  const at = clamp(part);
  return at * at * (3 - 2 * at);
};

/** How far along the edge is, from 0 to 1 and a little further, so the last grain goes too. */
export const edgeAt = (time: number) => clamp(time / SWEEP) * (1 + RAGGED);

/**
 * Everything follows from the time alone. So it can run backward from any moment, and the dust
 * becomes the thing again.
 */
export function flightOf(
  { x, y, chance, other }: Grain,
  time: number,
  { width, from, wind }: { width: number; from: 'left' | 'right'; wind: number },
): Flight | null {
  const along = from === 'left' ? x / width : 1 - x / width;
  const leaves = ((along + chance * RAGGED) / (1 + RAGGED)) * SWEEP;
  const age = (time - leaves) / (LIFE * (0.65 + other * 0.5));
  if (age <= 0 || age >= 1) return null;
  const way = from === 'left' ? 1 : -1;
  // Slow to let go, then the wind has it.
  const gone = age ** 1.7;
  const swirl = Math.sin(age * 5 + other * 9 + y * 0.05) * 16 * age;
  return {
    x: x + way * gone * (34 + chance * 96) * wind + swirl * 0.5,
    y: y - gone * (10 + other * 62) * wind + swirl,
    size: 1 - age * 0.55,
    seen: 1 - soft((age - 0.35) / 0.65),
  };
}

/** How much of its place is still open, from 1 to 0. */
export const roomAt = (time: number) => 1 - soft((time - CLOSE_FROM) / (CLOSED - CLOSE_FROM));
