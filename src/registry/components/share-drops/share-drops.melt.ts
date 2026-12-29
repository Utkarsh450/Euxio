export const PICTURE = { width: 152, height: 188 } as const;
export const DROP = 44;
/** From the middle of one drop to the next. */
const STEP = 60;
/** How much later each drop starts, as a part of the whole. */
const LATER = 0.11;

/** Seconds for the whole way down, and for the way back. */
const DOWN = 0.95;
const UP = 0.6;
/** After a hiccup of the browser it goes on where it was, instead of catching up with a jump. */
const LONGEST_FRAME = 0.04;

/** Where the drops are one frame later. */
export function nextProgress(progress: number, open: boolean, seconds: number): number {
  const time = Math.min(LONGEST_FRAME, Math.max(0, seconds));
  return open ? Math.min(1, progress + time / DOWN) : Math.max(0, progress - time / UP);
}

/** Goes a little past its goal and comes back. */
const settle = (t: number) => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;

/** How far drop `index` is on its way, from 0 in the picture to 1 in its place. */
export function dropProgress(progress: number, index: number, count: number): number {
  const time = 1 - LATER * Math.max(0, count - 1);
  return settle(Math.min(1, Math.max(0, (progress - index * LATER) / time)));
}

/** Where the middle of a drop is, seen from the middle of the bottom edge of the picture. */
export function dropPlace(progress: number, index: number, count: number) {
  const now = dropProgress(progress, index, count);
  const x = (index - (count - 1) / 2) * STEP;
  const edge = PICTURE.width / 2 - DROP / 2 - 8;
  const from = Math.min(edge, Math.max(-edge, x));
  return { x: from + (x - from) * now, y: -26 + 66 * now, scale: 0.7 + 0.3 * now };
}
