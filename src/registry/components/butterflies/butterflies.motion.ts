export interface Point {
  x: number;
  y: number;
}

export interface Butterfly extends Point {
  heading: number;
  speed: number;
  goal: Point;
  /** Seconds until it flies on. 0 or less means that it flies. */
  rest: number;
  /** Where the wings are in their beat. */
  beat: number;
  /** How far the wings are open, from 0 to 1. */
  open: number;
  /** Seconds it is still frightened. */
  fear: number;
  own: number;
}

export interface Meadow {
  width: number;
  height: number;
}

const PACE = 125;

export const somewhere = ({ width, height }: Meadow, random: () => number): Point => ({
  x: width * (0.06 + random() * 0.88),
  y: height * (0.1 + random() * 0.8),
});

export function newButterfly(meadow: Meadow, random: () => number): Butterfly {
  const place = somewhere(meadow, random);
  return {
    ...place,
    heading: random() * Math.PI * 2,
    speed: 0,
    goal: place,
    rest: 1 + random() * 6,
    beat: random() * 6,
    open: 1,
    fear: 0,
    own: random(),
  };
}

const inside = (value: number, most: number) => Math.max(most * 0.05, Math.min(most * 0.95, value));

/** Sends it away from a place, as fast as it can. */
export function startle(one: Butterfly, from: Point, meadow: Meadow, random: () => number) {
  const turn = Math.atan2(one.y - from.y, one.x - from.x) + (random() - 0.5) * 1.4;
  const far = 190 + random() * 170;
  one.goal = {
    x: inside(one.x + Math.cos(turn) * far, meadow.width),
    y: inside(one.y + Math.sin(turn) * far, meadow.height),
  };
  one.rest = 0;
  one.fear = 1.3;
}

export function flutter(
  one: Butterfly,
  meadow: Meadow,
  calm: number,
  seconds: number,
  random: () => number,
) {
  if (seconds <= 0) return;
  one.fear = Math.max(0, one.fear - seconds);
  if (one.rest > 0) {
    one.rest -= seconds;
    one.speed = 0;
    // Slow breaths with the wings, never quite closed.
    one.beat += seconds * (1.1 + one.own * 0.7);
    const breath = 0.62 + 0.38 * Math.cos(one.beat);
    one.open += (breath - one.open) * (1 - Math.exp(-seconds * 6));
    if (one.rest <= 0) one.goal = somewhere(meadow, random);
    return;
  }
  const x = one.goal.x - one.x;
  const y = one.goal.y - one.y;
  const far = Math.hypot(x, y);
  if (far < 5) {
    one.rest = (2.5 + random() * 6) * calm;
    return;
  }
  const fright = one.fear > 0 ? 2.3 : 1;
  const pace = Math.min(PACE * (0.8 + one.own * 0.4) * fright, far * 2.2 + 16);
  one.speed += (pace - one.speed) * (1 - Math.exp(-seconds * 5));
  one.beat += seconds * (15 + one.own * 5) * (one.fear > 0 ? 1.4 : 1);
  one.open = 0.5 + 0.5 * Math.cos(one.beat);
  // They never fly straight. Close to the goal they do, or they would never arrive.
  const stray = Math.min(1, far / 90) * 0.95;
  const way = Math.atan2(y, x) + Math.sin(one.beat * 0.31 + one.own * 9) * stray;
  const off = way - one.heading;
  one.heading +=
    (off - Math.round(off / (Math.PI * 2)) * Math.PI * 2) * (1 - Math.exp(-seconds * 9));
  const step = Math.min(far, one.speed * seconds);
  one.x += Math.cos(way) * step;
  one.y += Math.sin(way) * step - Math.sin(one.beat) * seconds * 22 * Math.min(1, far / 60);
}
