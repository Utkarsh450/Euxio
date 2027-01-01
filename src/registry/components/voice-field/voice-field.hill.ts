/** One dot and the gap next to it, in pixels. */
export const STEP = 7;

/** How high the hill is at `across`, from 0 to 1, before anything moves. */
export const shapeAt = (across: number): number => Math.exp(-(((across - 0.5) / 0.2) ** 2));

/** The sum of a few waves that never quite repeat, from 0 to 1. */
export const restless = (column: number, time: number): number =>
  0.5 +
  0.22 * Math.sin(column * 0.9 + time * 5.1) +
  0.18 * Math.sin(column * 0.37 - time * 3.3 + 1) +
  0.1 * Math.sin(column * 2.3 + time * 8.7 + 2);

/** Dots above each other in one column. In silence only a thin line is left. */
export function dotsAt(column: number, columns: number, level: number, time: number, most: number) {
  const shape = shapeAt((column + 0.5) / columns);
  const loud = level * (0.55 + 0.75 * restless(column, time));
  return Math.min(most, Math.round(shape * (0.12 + loud) * most + (shape > 0.02 ? 0.5 : 0)));
}

export const wordsIn = (text: string): string[] => text.split(/\s+/).filter(Boolean);

export const clock = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
