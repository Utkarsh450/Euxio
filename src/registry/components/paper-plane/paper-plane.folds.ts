export const WIDTH = 288;
export const HEIGHT = 224;

type Point = readonly [x: number, y: number];
const middle = WIDTH / 2;
/** Pixels from the top corners to where the first fold ends. */
const CORNER = 112;

/*
 * Seen from above, a corner that turns over a fold moves in a straight line across it.
 * So moving the corners in straight lines is a true fold, not a trick.
 */
const flat = {
  sheet: [
    [middle, 0],
    [middle + CORNER, 0],
    [WIDTH, 0],
    [WIDTH, HEIGHT],
    [middle, HEIGHT],
    [0, HEIGHT],
    [0, 0],
    [middle - CORNER, 0],
  ],
  left: [
    [middle, 0],
    [0, 0],
    [0, CORNER],
  ],
  right: [
    [middle, 0],
    [WIDTH, 0],
    [WIDTH, CORNER],
  ],
} as const satisfies Record<string, readonly Point[]>;

/** The top corners lie in the middle. */
const cornersIn = {
  sheet: [
    [middle, 0],
    [middle + 72, 56],
    [WIDTH, CORNER],
    [WIDTH, HEIGHT],
    [middle, HEIGHT],
    [0, HEIGHT],
    [0, CORNER],
    [middle - 72, 56],
  ],
  left: [
    [middle, 0],
    [middle - 4, CORNER],
    [0, CORNER],
  ],
  right: [
    [middle, 0],
    [middle + 4, CORNER],
    [WIDTH, CORNER],
  ],
} as const satisfies typeof flat | Record<string, readonly Point[]>;

/** The sides lie in the middle too, and the wings are out. */
const plane = {
  sheet: [
    [middle, 0],
    [middle + 36, 90],
    [middle + 62, 155],
    [middle + 88, HEIGHT],
    [middle, 186],
    [middle - 88, HEIGHT],
    [middle - 62, 155],
    [middle - 36, 90],
  ],
  left: [
    [middle, 0],
    [middle, 186],
    [middle - 26, 200],
  ],
  right: [
    [middle, 0],
    [middle, 186],
    [middle + 26, 200],
  ],
} as const satisfies typeof flat | Record<string, readonly Point[]>;

const stages = [flat, cornersIn, plane] as const;
export type PaperPart = keyof typeof flat;

/** The corners of one part, for a fold from 0 (flat) over 1 (corners in) to 2 (a plane). */
export function pointsAt(part: PaperPart, fold: number): string {
  const now = Math.min(2, Math.max(0, fold));
  const stage = Math.min(1, Math.floor(now));
  const share = now - stage;
  const from: readonly Point[] = stages[stage]?.[part] ?? [];
  const to: readonly Point[] = stages[stage + 1]?.[part] ?? [];
  return from
    .map(([x, y], index) => {
      const [toX, toY] = to[index] ?? [x, y];
      return `${(x + (toX - x) * share).toFixed(2)},${(y + (toY - y) * share).toFixed(2)}`;
    })
    .join(' ');
}

/** Where the plane is and how it turns, for a flight from 0 to 1. It dips first, then climbs. */
export function flightAt(flight: number) {
  const dip = Math.sin(Math.min(1, flight / 0.3) * Math.PI) * 14;
  const go = Math.max(0, (flight - 0.2) / 0.8);
  return {
    x: go ** 1.6 * 420 - dip,
    y: dip - go ** 2 * 230,
    turn: 62 - go * 10 + dip * 0.5,
  };
}
