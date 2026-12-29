export interface Spot {
  x: number;
  y: number;
}

export interface Rope {
  /** Where each knot is, and where it was one step before. */
  knots: { x: number; y: number; wasX: number; wasY: number }[];
}

const KNOTS = 15;
/** One step of the calculation, in seconds. Always the same, or a rope would behave differently on each screen. */
const STEP = 1 / 120;
const GRAVITY = 1500;
/** How much of its speed a rope keeps after one step. */
const KEEP = 0.984;
const ROUNDS = 9;

export function hangRope(from: Spot, to: Spot): Rope {
  return {
    knots: Array.from({ length: KNOTS }, (_, index) => {
      const part = index / (KNOTS - 1);
      const x = from.x + (to.x - from.x) * part;
      const y = from.y + (to.y - from.y) * part;
      return { x, y, wasX: x, wasY: y };
    }),
  };
}

/** Lets a rope swing for a moment, tied at both ends. Returns whether it still moves. */
export function swingRope(
  rope: Rope,
  from: Spot,
  to: Spot,
  slack: number,
  seconds: number,
): boolean {
  const { knots } = rope;
  const steps = Math.min(8, Math.max(1, Math.round(seconds / STEP)));
  const long = (Math.hypot(to.x - from.x, to.y - from.y) * (1 + slack) + slack * 30) / (KNOTS - 1);
  let fastest = 0;
  for (let step = 0; step < steps; step += 1) {
    for (const knot of knots) {
      const [speedX, speedY] = [(knot.x - knot.wasX) * KEEP, (knot.y - knot.wasY) * KEEP];
      knot.wasX = knot.x;
      knot.wasY = knot.y;
      knot.x += speedX;
      knot.y += speedY + GRAVITY * STEP * STEP;
    }
    for (let round = 0; round < ROUNDS; round += 1) {
      tie(knots[0], from);
      tie(knots.at(-1), to);
      for (let index = 1; index < knots.length; index += 1) {
        const [one, two] = [knots[index - 1], knots[index]];
        if (one && two) pull(one, two, long);
      }
    }
    tie(knots[0], from);
    tie(knots.at(-1), to);
  }
  for (const knot of knots) {
    fastest = Math.max(fastest, Math.hypot(knot.x - knot.wasX, knot.y - knot.wasY));
  }
  return fastest > 0.012;
}

function tie(knot: Rope['knots'][number] | undefined, place: Spot) {
  if (!knot) return;
  knot.x = place.x;
  knot.y = place.y;
}

/** A rope can't be stretched, but it can be loose. */
function pull(one: Rope['knots'][number], two: Rope['knots'][number], long: number) {
  const [x, y] = [two.x - one.x, two.y - one.y];
  const now = Math.hypot(x, y) || 1;
  if (now <= long) return;
  const half = (now - long) / now / 2;
  one.x += x * half;
  one.y += y * half;
  two.x -= x * half;
  two.y -= y * half;
}

/** Pushes the knots near a passing hand along with it. */
export function brushRope(rope: Rope, hand: Spot, by: Spot): boolean {
  let touched = false;
  for (const knot of rope.knots) {
    const near = Math.exp(-((Math.hypot(knot.x - hand.x, knot.y - hand.y) / 26) ** 2));
    if (near < 0.05) continue;
    knot.wasX -= Math.max(-9, Math.min(9, by.x)) * near * 0.4;
    knot.wasY -= Math.max(-9, Math.min(9, by.y)) * near * 0.4;
    touched = true;
  }
  return touched;
}

/** The place on a rope, from 0 at its beginning to 1 at its end. */
export function spotOn({ knots }: Rope, part: number): Spot {
  const place = Math.max(0, Math.min(1, part)) * (knots.length - 1);
  const index = Math.min(knots.length - 2, Math.floor(place));
  const [one, two] = [knots[index], knots[index + 1]];
  if (!one || !two) return { x: 0, y: 0 };
  const rest = place - index;
  return { x: one.x + (two.x - one.x) * rest, y: one.y + (two.y - one.y) * rest };
}
