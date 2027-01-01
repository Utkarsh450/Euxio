export interface Letter {
  /** The letter that belongs here. It holds the width, so the line never moves. */
  real: string;
  /** The wrong letter on top, or null once this place is right. */
  wrong: string | null;
}

/** How far ahead of the finished part letters may already be right, as a part of the text. */
const SPREAD = 0.35;

/** A fixed number from 0 to 1 for each place, so letters do not settle strictly in order. */
const early = (index: number) => ((index * 7919) % 101) / 101;

/** Is the letter at this place right, at `progress` from 0 to 1? */
export function isSettledAt(index: number, count: number, progress: number): boolean {
  const turn = (index / Math.max(1, count)) * (1 - SPREAD) + early(index) * SPREAD;
  return progress >= 1 || progress > turn;
}

/** The text at one moment, as words, so a line can only break between them. */
export function decode(
  text: string,
  progress: number,
  pick: () => string,
): readonly (readonly Letter[])[] {
  const count = Array.from(text).length;
  let place = 0;
  return text.split(' ').map((word) => {
    const letters = Array.from(word).map((real, index) => ({
      real,
      wrong: isSettledAt(place + index, count, progress) ? null : pick(),
    }));
    place += letters.length + 1;
    return letters;
  });
}

export const pickFrom = (letters: string) => () =>
  letters.charAt(Math.floor(Math.random() * letters.length));
