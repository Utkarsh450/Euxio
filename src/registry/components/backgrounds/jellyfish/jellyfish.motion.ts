export interface Spot {
  x: number;
  y: number;
}

export interface Jelly extends Spot {
  speedX: number;
  speedY: number;
  /** Where its top points. 0 is up. */
  turn: number;
  /** Where it is in its pulse, from 0 to 1. */
  pulse: number;
  /** How near it is, from 0 to 1. */
  near: number;
  color: number;
  own: number;
  /** How frightened it is, from 1 down to 0. */
  fright: number;
  /** How much the hand makes it glow, from 0 to 1. */
  glow: number;
  /** Threads below it. Each one is a chain of points. */
  threads: Spot[][];
}

export interface Water {
  width: number;
  height: number;
}

const THREADS = 7;
const LINKS = 11;

export const radiusOf = ({ near }: Pick<Jelly, 'near'>, size: number) => (13 + near * 25) * size;

/** How far the bell is pulled together, from 0 to 1. Quick to close, slow to open. */
export const squeezeOf = (pulse: number) =>
  pulse < 0.22
    ? Math.sin((pulse / 0.22) * (Math.PI / 2))
    : Math.cos(((pulse - 0.22) / 0.78) * (Math.PI / 2)) ** 1.6;

const angleTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Where a thread hangs on the bell, from -1 at the left to 1 at the right. */
const hookOf = (thread: number) => (thread / (THREADS - 1)) * 2 - 1;

function hook(jelly: Jelly, thread: number, size: number): Spot {
  const beside = hookOf(thread) * radiusOf(jelly, size) * (0.86 - 0.26 * squeezeOf(jelly.pulse));
  return {
    x: jelly.x + Math.cos(jelly.turn) * beside,
    y: jelly.y + Math.sin(jelly.turn) * beside,
  };
}

export function hangThreads(jelly: Jelly, size: number) {
  const link = (radiusOf(jelly, size) * 2.9) / LINKS;
  jelly.threads = Array.from({ length: THREADS }, (_, thread) => {
    const from = hook(jelly, thread, size);
    return Array.from({ length: LINKS }, (__, at) => ({ x: from.x, y: from.y + at * link }));
  });
}

export function newJelly(water: Water, color: number, size: number, random: () => number): Jelly {
  const jelly: Jelly = {
    x: random() * water.width,
    y: random() * water.height,
    speedX: 0,
    speedY: 0,
    turn: (random() - 0.5) * 0.7,
    pulse: random(),
    near: random(),
    color,
    own: random() * Math.PI * 2,
    fright: 0,
    glow: 0,
    threads: [],
  };
  hangThreads(jelly, size);
  return jelly;
}

export function startle(jelly: Jelly, { x, y }: Spot) {
  const far = Math.hypot(jelly.x - x, jelly.y - y) || 1;
  const near = Math.max(0, 1 - far / 320);
  if (near === 0) return;
  jelly.fright = Math.max(jelly.fright, 0.35 + near * 0.65);
  jelly.turn = Math.atan2(jelly.x - x, y - jelly.y);
  jelly.pulse = 0;
  jelly.speedX += ((jelly.x - x) / far) * near * 380;
  jelly.speedY += ((jelly.y - y) / far) * near * 380;
}

/** One moment of swimming. `hand` is where the pointer rests. */
export function swim(
  jelly: Jelly,
  water: Water,
  hand: Spot | null,
  { size, speed }: { size: number; speed: number },
  time: number,
  seconds: number,
) {
  const radius = radiusOf(jelly, size);
  // It wants to go up, a little to one side, or to the light of the hand.
  let goal = Math.sin(time * 0.13 + jelly.own) * 0.75;
  let bright = 0;
  if (hand && jelly.fright < 0.1) {
    const [awayX, awayY] = [hand.x - jelly.x, hand.y - jelly.y];
    const far = Math.hypot(awayX, awayY);
    bright = Math.max(0, 1 - far / 340);
    // They circle around it, instead of all lying on one point.
    const side = far < 95 ? 1.5 : 0.25;
    if (far < 340) goal = Math.atan2(awayX, -awayY) + (jelly.own > Math.PI ? side : -side);
  }
  jelly.glow += (bright - jelly.glow) * (1 - Math.exp(-seconds * 3));
  jelly.fright *= Math.exp(-seconds * 0.9);
  jelly.turn += angleTo(jelly.turn, goal) * (1 - Math.exp(-seconds * 0.8 * speed));

  const before = jelly.pulse;
  const pace = (0.42 + 0.12 * Math.sin(jelly.own * 5)) * speed + jelly.fright * 1.5;
  jelly.pulse = (jelly.pulse + pace * seconds) % 1;
  // Only closing the bell pushes it on.
  const closing = Math.max(0, squeezeOf(jelly.pulse) - squeezeOf(before));
  const thrust = closing * (34 + radius * 1.5) * (1 + jelly.fright);
  jelly.speedX += Math.sin(jelly.turn) * thrust;
  jelly.speedY -= Math.cos(jelly.turn) * thrust;
  const slower = Math.exp(-seconds * 1.15);
  jelly.speedX *= slower;
  jelly.speedY *= slower;
  jelly.x += jelly.speedX * seconds;
  jelly.y += jelly.speedY * seconds;

  // Out of the picture at one side, it comes back at the other, threads and all.
  const room = radius * 4.2;
  const [x, y] = [jelly.x, jelly.y];
  if (jelly.y < -room) jelly.y = water.height + radius * 1.5;
  else if (jelly.y > water.height + room) jelly.y = -radius * 1.5;
  if (jelly.x < -room) jelly.x = water.width + room;
  else if (jelly.x > water.width + room) jelly.x = -room;
  if (x !== jelly.x || y !== jelly.y) hangThreads(jelly, size);
  else trail(jelly, size, speed, time, seconds);
}

/** The threads are pulled along, each point by the one before it. */
function trail(jelly: Jelly, size: number, speed: number, time: number, seconds: number) {
  const link = (radiusOf(jelly, size) * 2.9) / LINKS;
  for (const [thread, points] of jelly.threads.entries()) {
    let lead = hook(jelly, thread, size);
    const wave = Math.cos(jelly.turn);
    for (const [at, point] of points.entries()) {
      if (at > 0) {
        // They sink slowly, and the water moves them.
        const sway =
          Math.sin(time * 1.4 + jelly.own + thread * 0.9 - at * 0.55) * 9 * Math.min(1, speed);
        point.x += (sway * wave - Math.sin(jelly.turn) * 10) * seconds;
        point.y += (Math.cos(jelly.turn) * 10 + 7) * seconds;
        const [x, y] = [point.x - lead.x, point.y - lead.y];
        const far = Math.hypot(x, y) || 1;
        if (far > link || far < link * 0.7) {
          const long = far > link ? link : link * 0.7;
          point.x = lead.x + (x / far) * long;
          point.y = lead.y + (y / far) * long;
        }
      } else Object.assign(point, lead);
      lead = point;
    }
  }
}
