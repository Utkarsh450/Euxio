/** Seconds for the slow wave to pass over the text once. */
const ROUND = 5;
/** The slow wave is lower than the one under the pointer. */
const CALM = 0.75;

/** How strongly a letter reacts, from 0 to 1. Smooth at both ends, so no letter ever snaps. */
export function strengthAt(distance: number, reach: number): number {
  const near = Math.max(0, 1 - Math.abs(distance) / Math.max(1, reach));
  return near * near * (3 - 2 * near);
}

/** The strength of the slow wave for the letter at `part`, from 0 to 1 along the text. */
export function idleStrength(part: number, time: number): number {
  // It starts before the first letter and leaves after the last one.
  const crest = ((time / ROUND) % 1) * 1.8 - 0.4;
  const near = Math.max(0, 1 - Math.abs(part - crest) / 0.4);
  return CALM * near * near * (3 - 2 * near);
}

/** Seconds until a tap has crossed the text, and how many pixels it goes in one. */
export const PULSE_LIFE = 1.4;
const PULSE_PACE = 780;

/** The strength of the ring from a tap, `age` seconds ago. */
export const pulseStrength = (distance: number, age: number, reach: number) =>
  strengthAt(distance - age * PULSE_PACE, reach) * Math.max(0, 1 - age / PULSE_LIFE);

/** The weight that decides how much room the line takes. A little above the lightest. */
export const restingWeight = ([light, bold]: readonly [number, number]) =>
  Math.round(light + (bold - light) * 0.35);

export interface LetterSize {
  /** Where its room starts in the word, and how wide the letter is at both ends. */
  left: number;
  light: number;
  bold: number;
}

/**
 * How far each letter of a word moves from its room, so letters of any weight stand evenly.
 * The word stays in the middle of its room, so the rest of the line never moves.
 */
export function spread(sizes: readonly LetterSize[], strengths: readonly number[], room: number) {
  const widths = sizes.map(({ light, bold }, at) => light + (bold - light) * (strengths[at] ?? 0));
  let x = (room - widths.reduce((sum, width) => sum + width, 0)) / 2;
  return sizes.map(({ left }, at) => {
    const shift = x - left;
    x += widths[at] ?? 0;
    return shift;
  });
}

/** Moves toward the goal. The same speed on every screen, and never past it. */
export const approach = (value: number, goal: number, seconds: number) =>
  value + (goal - value) * (1 - Math.exp(-seconds * 11));
