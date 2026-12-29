export interface Knot {
  x: number;
  y: number;
  /** Where it was one step ago. The difference is its speed. */
  oldX: number;
  oldY: number;
  fixed: boolean;
}

export interface Rope {
  knots: Knot[];
  /** The length between two knots. */
  link: number;
  /** One hangs from every knot that carries a bulb. */
  bulbs: { knot: number; end: Knot }[];
}

export const STEP = 1 / 120;
const FALL = 1500;
/** What is left of the speed after one step. */
const KEEP = 0.991;
const PASSES = 14;
/** How far a bulb hangs below its string. */
export const HANG = 15;

const knotAt = (x: number, y: number, fixed = false): Knot => ({ x, y, oldX: x, oldY: y, fixed });

/** Hangs a rope between the two sides, a little longer than the way, so it sags. */
export function hangRope(width: number, y: number, gap: number, sag: number): Rope {
  const bulbs = Math.max(2, Math.round(width / gap));
  const links = bulbs * 2;
  const knots = Array.from({ length: links + 1 }, (_, at) => {
    const along = at / links;
    return knotAt(along * width, y + 4 * sag * along * (1 - along), at === 0 || at === links);
  });
  // The length of a flat curve with this sag.
  const link = (width * (1 + (8 / 3) * (sag / width) ** 2)) / links;
  return {
    knots,
    link,
    bulbs: Array.from({ length: bulbs }, (_, at) => {
      const knot = at * 2 + 1;
      const { x, y: high } = knots[knot] ?? knotAt(0, 0);
      return { knot, end: knotAt(x, high + HANG) };
    }),
  };
}

function move(knot: Knot, pushX: number) {
  if (knot.fixed) return;
  const speedX = (knot.x - knot.oldX) * KEEP;
  const speedY = (knot.y - knot.oldY) * KEEP;
  knot.oldX = knot.x;
  knot.oldY = knot.y;
  knot.x += speedX + pushX * STEP * STEP;
  knot.y += speedY + FALL * STEP * STEP;
}

/** Brings two knots back to their distance. `share` is the part the first one moves. */
function pull(one: Knot, two: Knot, length: number, share: number) {
  const x = two.x - one.x;
  const y = two.y - one.y;
  const far = Math.hypot(x, y) || 0.001;
  const off = (far - length) / far;
  const first = one.fixed ? 0 : two.fixed ? 1 : share;
  const second = two.fixed ? 0 : 1 - first;
  one.x += x * off * first;
  one.y += y * off * first;
  two.x -= x * off * second;
  two.y -= y * off * second;
}

/** One step of time. `windAt` is the push to the side at a place. */
export function swingRope({ knots, link, bulbs }: Rope, windAt: (x: number) => number) {
  for (const knot of knots) move(knot, windAt(knot.x));
  for (const { end } of bulbs) move(end, windAt(end.x) * 1.6);
  for (let pass = 0; pass < PASSES; pass += 1) {
    for (let at = 1; at < knots.length; at += 1) {
      const [one, two] = [knots[at - 1], knots[at]];
      if (one && two) pull(one, two, link, 0.5);
    }
  }
  for (const { knot, end } of bulbs) {
    const from = knots[knot];
    // The string is heavier, so the bulb follows it more than the other way round.
    if (from) pull(from, end, HANG, 0.12);
  }
}

/** Pushes everything near a place, as a hand that brushes past. */
export function brushRope(
  { knots, bulbs }: Rope,
  place: { x: number; y: number },
  push: { x: number; y: number },
  reach: number,
) {
  for (const knot of [...knots, ...bulbs.map(({ end }) => end)]) {
    if (knot.fixed) continue;
    const near = 1 - Math.hypot(knot.x - place.x, knot.y - place.y) / reach;
    if (near <= 0) continue;
    knot.oldX -= push.x * near;
    knot.oldY -= push.y * near;
  }
}

/** The furthest any part moved in the last step, in pixels. */
export const unrest = ({ knots, bulbs }: Rope) =>
  Math.max(
    ...[...knots, ...bulbs.map(({ end }) => end)].map(({ x, y, oldX, oldY }) =>
      Math.hypot(x - oldX, y - oldY),
    ),
  );
