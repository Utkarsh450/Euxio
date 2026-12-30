export interface Spot {
  x: number;
  y: number;
}
export interface Size {
  width: number;
  height: number;
}

const at = (value: number) => Math.round(value * 100) / 100;

/** The part of a sheet on one side of a line. Above 0, `sideOf` keeps a place. */
function cut(sheet: readonly Spot[], sideOf: (spot: Spot) => number): Spot[] {
  return sheet.flatMap((spot, i) => {
    const next = sheet[(i + 1) % sheet.length] ?? spot;
    const [here, there] = [sideOf(spot), sideOf(next)];
    const kept = here >= 0 ? [spot] : [];
    if (here >= 0 === there >= 0) return kept;
    const part = here / (here - there);
    return [
      ...kept,
      { x: spot.x + (next.x - spot.x) * part, y: spot.y + (next.y - spot.y) * part },
    ];
  });
}

const polygon = (spots: readonly Spot[]) =>
  spots.length < 3
    ? 'polygon(0 0, 0 0, 0 0)'
    : `polygon(${spots.map(({ x, y }) => `${at(x)}px ${at(y)}px`).join(', ')})`;

export interface Fold {
  /** What still sticks. */
  front: string;
  /** What is off, before it is turned over. */
  back: string;
  /** Turns the back over the fold. */
  turn: string;
  /** For gradients that run away from the fold: their angle, and where the fold is on it. */
  angle: number;
  start: number;
}

/** Folds a sheet so that its lower right corner lies at `corner`, like paper would. */
export function foldAt(corner: Spot, { width, height }: Size): Fold {
  const pull = { x: width - corner.x, y: height - corner.y };
  const far = Math.hypot(pull.x, pull.y) || 0.0001;
  const way = { x: pull.x / far, y: pull.y / far };
  const middle = { x: (width + corner.x) / 2, y: (height + corner.y) / 2 };
  const sheet = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: 0, y: height },
  ];
  const past = (spot: Spot) => (spot.x - middle.x) * way.x + (spot.y - middle.y) * way.y;
  const off = 2 * (middle.x * way.x + middle.y * way.y);
  const long = Math.abs(width * way.x) + Math.abs(height * way.y);
  return {
    front: polygon(cut(sheet, (spot) => -past(spot))),
    back: polygon(cut(sheet, past)),
    turn: `matrix(${[
      1 - 2 * way.x * way.x,
      -2 * way.x * way.y,
      -2 * way.x * way.y,
      1 - 2 * way.y * way.y,
      off * way.x,
      off * way.y,
    ]
      .map((value) => Math.round(value * 100_000) / 100_000)
      .join(', ')})`,
    angle: at((Math.atan2(way.x, -way.y) * 180) / Math.PI),
    start: at(long / 2 - past({ x: width / 2, y: height / 2 })),
  };
}

/** Whether so much of it is off that the rest lets go too. */
export const letsGo = (corner: Spot, { width, height }: Size) =>
  Math.hypot(width - corner.x, height - corner.y) > Math.hypot(width, height) * 0.72;
