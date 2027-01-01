/** Pixels. */
export const THUMB = 26;
export const TRAVEL = 22;
export const STRETCH = 7;

const strokes = {
  cross: ['M5 5L11 11', 'M11 5L5 11'],
  check: ['M3.5 8.5L6.75 11.5', 'M12.5 5L6.75 11.5'],
} as const;
export const markStrokes = [0, 1].map((stroke) => [
  strokes.cross[stroke] ?? '',
  strokes.check[stroke] ?? '',
]);

/** Where the thumb is, from 0 (off) to 1 (on), after a drag of `distance` pixels. */
export function dragTo(start: number, distance: number): number {
  return Math.min(1, Math.max(0, start + distance / TRAVEL));
}

/** While it is stretched it keeps touching the side it leans on. */
export function thumbLeft(progress: number, stretch: number): number {
  return progress * (TRAVEL - stretch * STRETCH);
}
