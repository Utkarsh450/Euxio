export interface Rocket {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  /** Bursts at this height. */
  goal: number;
  power: number;
  color: number;
}

export interface Spark {
  x: number;
  y: number;
  speedX: number;
  speedY: number;
  age: number;
  /** Seconds it glows. */
  lasts: number;
  color: number;
}

const FALL = 150;
const RISE_FALL = 520;
/** How fast the air slows a spark. */
const AIR = 1.9;

/** Starts below, just fast enough to reach the place where it bursts. */
export function launch(
  goal: { x: number; y: number },
  floor: number,
  power: number,
  color: number,
  aside: number,
): Rocket {
  const high = Math.max(20, floor - goal.y);
  // It still climbs a little when it bursts.
  const speedY = -Math.sqrt(2 * RISE_FALL * (high + 12));
  const time = (-speedY - Math.sqrt(2 * RISE_FALL * 12)) / RISE_FALL;
  return {
    x: goal.x - aside,
    y: floor,
    speedX: aside / time,
    speedY,
    goal: goal.y,
    power,
    color,
  };
}

/** Returns whether it still climbs. */
export function climb(rocket: Rocket, seconds: number): boolean {
  rocket.x += rocket.speedX * seconds;
  rocket.y += rocket.speedY * seconds + (RISE_FALL * seconds * seconds) / 2;
  rocket.speedY += RISE_FALL * seconds;
  return rocket.y > rocket.goal && rocket.speedY < 0;
}

export const shapes = ['ball', 'ring', 'star', 'heart'] as const;
export type Shape = (typeof shapes)[number];

/** How far a spark flies in a direction, from 0 to 1. This draws the shape. */
function reachOf(shape: Shape, turn: number, random: () => number): number {
  if (shape === 'ring') return 0.92 + random() * 0.08;
  if (shape === 'star') {
    const part = (((turn / (Math.PI * 2)) * 5) % 1) * 2 - 1;
    return 0.42 + 0.58 * Math.abs(part) ** 1.4;
  }
  // Even over the surface of a ball, seen from the side.
  return Math.sqrt(1 - (random() * 2 - 1) ** 2) * (0.75 + random() * 0.25);
}

function heartAt(turn: number) {
  const x = 16 * Math.sin(turn) ** 3;
  const y =
    13 * Math.cos(turn) - 5 * Math.cos(2 * turn) - 2 * Math.cos(3 * turn) - Math.cos(4 * turn);
  return { x: x / 17, y: -y / 17 };
}

export function burst(
  { x, y, power, color }: Rocket,
  shape: Shape,
  size: number,
  random: () => number,
): Spark[] {
  const count = Math.round((shape === 'ball' ? 150 : 84) * Math.sqrt(power));
  const speed = 430 * size * Math.sqrt(power);
  const outline = Array.from({ length: count }, (_, at) => {
    const turn = (at / count) * Math.PI * 2;
    const reach = shape === 'heart' ? 1 : reachOf(shape, turn, random);
    const way = shape === 'heart' ? heartAt(turn) : { x: Math.sin(turn), y: -Math.cos(turn) };
    return {
      x,
      y,
      speedX: way.x * reach * speed,
      speedY: way.y * reach * speed,
      age: 0,
      lasts: (1.1 + random() * 0.7) * Math.sqrt(power),
      color: shape === 'ball' && at % 3 === 0 ? color + 1 : color,
    };
  });
  if (shape === 'ball') return outline;
  // A drawn shape gets a small ball of another color in its middle.
  const heart = burst(
    { x, y, power: power * 0.3, color: color + 1, goal: y, speedX: 0, speedY: 0 },
    'ball',
    size,
    random,
  );
  return [...outline, ...heart];
}

/** Returns whether it still glows. */
export function glow(spark: Spark, seconds: number): boolean {
  const slower = Math.exp(-AIR * seconds);
  spark.speedX *= slower;
  spark.speedY = spark.speedY * slower + FALL * seconds;
  spark.x += spark.speedX * seconds;
  spark.y += spark.speedY * seconds;
  spark.age += seconds;
  return spark.age < spark.lasts;
}
