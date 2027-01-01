/** An open ring: 270 of 360 degrees. */
export const sweep = 0.75;

/** The part of the whole circle that is drawn, from 0 to 0.75. */
export const arcOf = (value: number, goal: number) =>
  goal > 0 ? Math.min(1, Math.max(0, value / goal)) * sweep : 0;
