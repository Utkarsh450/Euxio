export interface Domino {
  /** How far it has tipped, in radians. 0 stands, and the sign is the direction along the ring. */
  angle: number;
  speed: number;
  /** 1 falls forward along the ring, -1 backward, and 0 stands. */
  way: -1 | 0 | 1;
  /** Seconds until it stands up again. Null while it stands or falls. */
  wait: number | null;
}

/** It touches the next one at this angle. */
const TOUCH = 0.42;
/** It lies on the next one that lies too. */
const LIES = 1.17;
/** Seconds that everything lies, and from one to the next when they stand up. */
const REST = 1.1;
const STEP = 0.014;

export const standUp = (count: number): Domino[] =>
  Array.from({ length: count }, () => ({ angle: 0, speed: 0, way: 0, wait: null }));

const push = (domino: Domino, way: -1 | 1, speed: number) => {
  domino.way = way;
  domino.speed = way * speed;
};

/** Tips one. The one behind it goes the other way, so the wave runs around both sides. */
export function tip(ring: readonly Domino[], at: number): boolean {
  const first = ring[at];
  const behind = ring[(at - 1 + ring.length) % ring.length];
  if (!first || !behind || ring.some(({ way }) => way !== 0)) return false;
  push(first, 1, 3);
  if (behind !== first) push(behind, -1, 3);
  return true;
}

/** Lets time pass. `landed` hears about every domino that is hit. Returns whether something moves. */
export function fall(
  ring: readonly Domino[],
  seconds: number,
  landed?: (at: number) => void,
): boolean {
  let moving = false;
  for (const [at, one] of ring.entries()) {
    if (one.wait !== null) {
      moving = true;
      one.wait -= seconds;
      if (one.wait > 0) continue;
      // It swings up like on a spring, a little over the middle and back.
      one.speed += (-one.angle * 130 - one.speed * 13) * seconds;
      one.angle += one.speed * seconds;
      if (Math.abs(one.angle) < 0.004 && Math.abs(one.speed) < 0.04) {
        Object.assign(one, { angle: 0, speed: 0, way: 0, wait: null });
      }
      continue;
    }
    if (one.way === 0) {
      // A nudge of the pointer. It wobbles, but stays on its feet.
      if (one.angle === 0 && one.speed === 0) continue;
      one.speed += (-one.angle * 160 - one.speed * 9) * seconds;
      one.angle += one.speed * seconds;
      if (Math.abs(one.angle) < 0.002 && Math.abs(one.speed) < 0.02) {
        one.angle = 0;
        one.speed = 0;
      }
      moving = true;
      continue;
    }
    const next = ring[(at + one.way + ring.length) % ring.length];
    // Where both waves meet, the last two lean on each other.
    const most = next && next.way === -one.way ? TOUCH : LIES;
    if (Math.abs(one.angle) >= most && one.speed === 0) continue;
    moving = true;
    one.speed += one.way * (9 + Math.sin(Math.abs(one.angle)) * 46) * seconds;
    one.angle += one.speed * seconds;
    if (next && next.way === 0 && Math.abs(one.angle) >= TOUCH) {
      push(next, one.way, Math.min(7, Math.abs(one.speed) * 0.8));
      landed?.((at + one.way + ring.length) % ring.length);
    }
    if (Math.abs(one.angle) >= most) {
      one.angle = one.way * most;
      one.speed = 0;
    }
  }
  return moving;
}

/** Once all of them lie, they stand up one after the other, from the place where it began. */
export function rise(ring: readonly Domino[], from: number) {
  for (const [at, one] of ring.entries()) {
    const far = Math.abs(at - from);
    one.wait = REST + Math.min(far, ring.length - far) * STEP;
  }
}

export const allLie = (ring: readonly Domino[]) =>
  ring.every(({ way, wait, speed }) => way !== 0 && wait === null && speed === 0);
