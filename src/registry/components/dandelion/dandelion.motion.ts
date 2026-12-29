export interface Point {
  x: number;
  y: number;
}

export interface Seed {
  /** Where it sits on the ball, from -1 to 1. */
  onX: number;
  onY: number;
  /** How near it is to us, from -1 to 1. */
  near: number;
  /** Null while it still sits there. */
  flight: (Point & { speedX: number; speedY: number; angle: number; own: number }) | null;
  /** From 0 to 1, when it grows again. */
  grown: number;
}

export interface Flower {
  /** The place in the ground, and how high it grows. */
  rootX: number;
  height: number;
  radius: number;
  /** How far the head is bent aside, in pixels. */
  bend: number;
  bendSpeed: number;
  own: number;
  seeds: Seed[];
  /** Seconds since the last seed left. */
  bare: number;
}

const SEEDS = 92;
const GOLDEN = Math.PI * (3 - Math.sqrt(5));
/** Seconds until new seeds grow. */
export const REST = 2.4;

/** Seeds spread evenly over a ball. */
export function newSeeds(): Seed[] {
  return Array.from({ length: SEEDS }, (_, at) => {
    const near = 1 - ((at + 0.5) / SEEDS) * 2;
    const wide = Math.sqrt(1 - near * near);
    return {
      onX: Math.cos(at * GOLDEN) * wide,
      onY: Math.sin(at * GOLDEN) * wide,
      near,
      flight: null,
      grown: 1,
    };
  });
}

const places = [0.2, 0.82, 0.36, 0.66, 0.08, 0.93, 0.5] as const;
const heights = [0.66, 0.74, 0.36, 0.42, 0.44, 0.38, 0.28] as const;

export function newFlower(at: number, width: number, height: number, size: number): Flower {
  const tall = heights[at % heights.length] ?? 0.5;
  return {
    rootX: width * (places[at % places.length] ?? 0.5),
    height: height * tall,
    radius: Math.min(width * 0.13, height * 0.15) * (0.62 + tall * 0.55) * size,
    bend: 0,
    bendSpeed: 0,
    own: at * 2.1,
    seeds: newSeeds(),
    bare: 0,
  };
}

export const headOf = ({ rootX, height, bend }: Flower, floor: number): Point => ({
  x: rootX + bend,
  // The stem keeps its length, so a bent head is lower.
  y: floor - height + (bend * bend) / (height * 2),
});

/** Sways the stem. `push` is the wind on it, in pixels it would hold the head aside. */
export function sway(flower: Flower, push: number, seconds: number): boolean {
  const most = flower.height * 0.55;
  const goal = Math.max(-most, Math.min(most, push));
  const steps = Math.max(1, Math.round(seconds * 120));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    flower.bendSpeed += ((goal - flower.bend) * 26 - flower.bendSpeed * 3.4) * time;
    flower.bend += flower.bendSpeed * time;
  }
  return Math.abs(goal - flower.bend) + Math.abs(flower.bendSpeed) > 0.4;
}

/** Lets a seed go, away from the breath. */
export function release(seed: Seed, place: Point, blow: Point, random: () => number) {
  seed.flight = {
    ...place,
    speedX: blow.x * (0.5 + random() * 0.7) + seed.onX * 40,
    speedY: blow.y * (0.5 + random() * 0.7) + seed.onY * 40 - 30,
    angle: Math.atan2(seed.onY, seed.onX) + Math.PI / 2,
    own: random() * Math.PI * 2,
  };
}

/** Floats a seed. Its parachute soon carries it with the wind, upward and in small arcs. */
export function float(seed: Seed, wind: number, time: number, seconds: number) {
  const { flight } = seed;
  if (!flight) return;
  const calm = 1 - Math.exp(-seconds * 1.5);
  const driftX = 34 * wind + 26 + Math.sin(time * 1.1 + flight.own) * 24;
  const driftY = -32 + Math.cos(time * 1.4 + flight.own * 2) * 18;
  flight.speedX += (driftX - flight.speedX) * calm;
  flight.speedY += (driftY - flight.speedY) * calm;
  flight.x += flight.speedX * seconds;
  flight.y += flight.speedY * seconds;
  const upright = Math.max(-0.7, Math.min(0.7, flight.speedX * 0.006));
  const off = upright - flight.angle;
  flight.angle += (off - Math.round(off / (Math.PI * 2)) * Math.PI * 2) * calm * 1.4;
}
