/** Pixels. */
export const HANDLE = 48;

/** Letting go after this point finishes the slide. */
export const TAKE_OVER = 0.55;

/** How far along the track the handle is, from 0 to 1. */
export function slideProgress(start: number, distance: number, trackWidth: number): number {
  const room = trackWidth - HANDLE;
  if (room <= 0) return start;
  return Math.min(1, Math.max(0, start + distance / room));
}
