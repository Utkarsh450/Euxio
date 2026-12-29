export interface Point {
  x: number;
  y: number;
}

export interface Drop {
  color: number;
  edge: Point[];
}

/** Longer edges get a point in between, shorter ones lose one. */
const LONG = 7;
const SHORT = 1.6;
const MOST_POINTS = 900;

export const newDrop = ({ x, y }: Point, color: number): Drop => ({
  color,
  edge: Array.from({ length: 48 }, (_, at) => {
    const turn = (at / 48) * Math.PI * 2;
    // Almost nothing yet. It gets its size from `spread`.
    return { x: x + Math.cos(turn) * 0.5, y: y + Math.sin(turn) * 0.5 };
  }),
});

/**
 * More paint flows in at a place and pushes everything away from it.
 * Nothing is squeezed: every drop keeps exactly its area, as on real water.
 */
export function spread(drops: readonly Drop[], place: Point, area: number) {
  for (const { edge } of drops) {
    for (const point of edge) {
      const x = point.x - place.x;
      const y = point.y - place.y;
      const far = x * x + y * y || 0.01;
      const push = Math.sqrt(1 + area / far);
      point.x = place.x + x * push;
      point.y = place.y + y * push;
    }
  }
}

/** Pulls the paint along a short stroke, less the further away it is. */
export function comb(drops: readonly Drop[], from: Point, to: Point, reach: number, force: number) {
  const wayX = to.x - from.x;
  const wayY = to.y - from.y;
  const long = wayX * wayX + wayY * wayY;
  if (long === 0) return;
  for (const { edge } of drops) {
    for (const point of edge) {
      const along = ((point.x - from.x) * wayX + (point.y - from.y) * wayY) / long;
      const part = Math.max(0, Math.min(1, along));
      const x = point.x - from.x - wayX * part;
      const y = point.y - from.y - wayY * part;
      const pull = force * Math.exp(-(x * x + y * y) / (reach * reach));
      point.x += wayX * pull;
      point.y += wayY * pull;
    }
  }
}

/** Keeps the edges smooth where they were stretched, and light where they were not. */
export function refine(drop: Drop) {
  const { edge } = drop;
  const next: Point[] = [];
  let before = edge.at(-1);
  for (const point of edge) {
    if (!before) break;
    const far = Math.hypot(point.x - before.x, point.y - before.y);
    if (far < SHORT && edge.length > 24) continue;
    if (far > LONG && edge.length < MOST_POINTS) {
      next.push({ x: (point.x + before.x) / 2, y: (point.y + before.y) / 2 });
    }
    next.push(point);
    before = point;
  }
  drop.edge = next;
}

export const areaOf = ({ edge }: Drop) =>
  Math.abs(
    edge.reduce((sum, { x, y }, at) => {
      const next = edge[(at + 1) % edge.length] ?? { x, y };
      return sum + x * next.y - next.x * y;
    }, 0) / 2,
  );
