/** Seconds until the last dot is gone. */
export const LASTS = 1.45;
/** The width of the soft front, as a part of the way. */
const AHEAD = 0.1;
const BEHIND = 0.3;

/** How far the front is from where it began. At 1 it has crossed everything, and then its tail leaves too. */
export const frontAt = (time: number) =>
  (1 - (1 - Math.min(1, Math.max(0, time / LASTS))) ** 1.8) * (1 + BEHIND);

/** The size of a dot from 0 to 1. `away` is its distance to the front: above 0 the wave is still coming. */
export function swell(away: number): number {
  const part = away > 0 ? away / AHEAD : -away / BEHIND;
  return part >= 1 ? 0 : (1 - part * part) ** 1.5;
}

/** Light that stays at the rim of the card for a moment, `rim` pixels from it. All of it is out at the end. */
export function rimGlow(rim: number, passed: number, time: number): number {
  if (passed <= 0) return 0;
  return Math.max(0, 1 - rim / 14) * Math.max(0, 1 - time / LASTS) * 0.9;
}
