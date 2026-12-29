export interface Point {
  x: number;
  y: number;
}

export interface Ribbon {
  points: Point[];
  speedX: number;
  speedY: number;
  /** So every ribbon has a way of its own. */
  own: number;
}

export const POINTS = 44;
/** Pieces painted between two points. */
const PARTS = 4;

export const newRibbon = (start: Point, own: number): Ribbon => ({
  points: Array.from({ length: POINTS }, () => ({ ...start })),
  speedX: 0,
  speedY: 0,
  own,
});

/** Where a ribbon flies by itself. */
export function wander(own: number, time: number, width: number, height: number): Point {
  const turn = time * 0.55 + own * 1.9;
  return {
    x: width * (0.5 + 0.42 * Math.sin(turn) + 0.05 * Math.sin(turn * 2.3 + own)),
    y: height * (0.5 + 0.34 * Math.sin(turn * 1.7 + own * 1.3)),
  };
}

/** Around the hand, so the ribbons do not all lie in one place. Holding makes it a whirl. */
export function around(hand: Point, own: number, time: number, press: number): Point {
  const turn = own * 1.26 + time * (1.2 + 8 * press);
  const far = 26 + 84 * press;
  return { x: hand.x + Math.cos(turn) * far, y: hand.y + Math.sin(turn) * far };
}

/** Pulls the first point to a goal and lets the others follow, each a fixed step behind. */
export function fly(ribbon: Ribbon, goal: Point, seconds: number, gap: number, sink = 26) {
  const steps = Math.max(1, Math.round(seconds * 120));
  const time = seconds / steps;
  const [head, ...rest] = ribbon.points;
  if (!head) return;
  const stiff = 58 - ribbon.own * 6;
  for (let step = 0; step < steps; step += 1) {
    ribbon.speedX += ((goal.x - head.x) * stiff - ribbon.speedX * 9.5) * time;
    ribbon.speedY += ((goal.y - head.y) * stiff - ribbon.speedY * 9.5) * time;
    head.x += ribbon.speedX * time;
    head.y += ribbon.speedY * time;
    let before: Point = head;
    for (const [at, point] of rest.entries()) {
      // Silk sinks a little, more toward the loose end.
      point.y += (sink * time * at) / POINTS;
      const x = point.x - before.x;
      const y = point.y - before.y;
      const far = Math.hypot(x, y);
      if (far > gap) {
        point.x = before.x + (x / far) * gap;
        point.y = before.y + (y / far) * gap;
      }
      before = point;
    }
  }
}

export interface Strip {
  left: Point;
  right: Point;
  /** From -1 to 1: how the silk faces the light here. */
  face: number;
}

/** More points on the smooth curve through the given ones, so no corner can be seen. */
export function smooth(points: readonly Point[], parts: number): Point[] {
  const last = points.length - 1;
  return Array.from({ length: last * parts + 1 }, (_, step) => {
    const at = Math.min(last - 1, Math.floor(step / parts));
    const t = step / parts - at;
    const one = points[at] ?? { x: 0, y: 0 };
    const two = points[at + 1] ?? one;
    const before = points[at - 1] ?? one;
    const after = points[at + 2] ?? two;
    const between = (a: number, b: number, c: number, d: number) =>
      b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
    return {
      x: between(before.x, one.x, two.x, after.x),
      y: between(before.y, one.y, two.y, after.y),
    };
  });
}

/** The two edges of a ribbon. It turns around itself, so its width comes and goes. */
export function stripsOf(ribbon: Ribbon, thickness: number, time: number): Strip[] {
  const { own } = ribbon;
  const points = smooth(ribbon.points, PARTS);
  return points.map((point, at) => {
    const before = points[Math.max(0, at - 1)] ?? point;
    const after = points[Math.min(points.length - 1, at + 1)] ?? point;
    const x = after.x - before.x;
    const y = after.y - before.y;
    const far = Math.hypot(x, y) || 1;
    const along = at / (points.length - 1);
    const face = Math.cos(along * 9 - time * 1.5 + own * 2.1);
    const slim = Math.sin(Math.PI * along ** 0.75) ** 0.6;
    const half = (thickness / 2) * slim * (0.16 + 0.84 * Math.abs(face));
    const [sideX, sideY] = [(-y / far) * half, (x / far) * half];
    return {
      left: { x: point.x + sideX, y: point.y + sideY },
      right: { x: point.x - sideX, y: point.y - sideY },
      face,
    };
  });
}
