export interface Drop {
  x: number;
  y: number;
  radius: number;
  speed: number;
  /** Seconds it still sticks to the glass. */
  stuck: number;
}

/** Smaller drops do not run. */
const SMALLEST = 1.6;
export const newDrop = (x: number, y: number, radius: number): Drop => ({
  x,
  y,
  radius,
  speed: 0,
  stuck: 0.15,
});

/** Lets a drop run. It stops and starts again, and loses water on its way. Returns whether it is still there. */
export function runDrop(drop: Drop, height: number, seconds: number, random: () => number) {
  if (drop.stuck > 0) {
    drop.stuck -= seconds;
    drop.speed *= Math.exp(-seconds * 12);
  } else {
    drop.speed += (drop.radius * 34 - drop.speed) * (1 - Math.exp(-seconds * 3));
    if (random() < seconds * 1.1) drop.stuck = 0.1 + random() * 0.7;
  }
  const way = drop.speed * seconds;
  drop.y += way;
  drop.x += Math.sin(drop.y * 0.05 + drop.radius * 9) * way * 0.06;
  drop.radius -= way * 0.0055;
  return drop.radius > SMALLEST && drop.y < height + drop.radius;
}

/** Two drops that meet become one. */
export function joinDrops(drops: readonly Drop[]): Drop[] {
  const kept: Drop[] = [];
  for (const drop of drops) {
    const other = kept.find(
      ({ x, y, radius }) => Math.hypot(x - drop.x, y - drop.y) < (radius + drop.radius) * 0.8,
    );
    if (!other) kept.push(drop);
    else {
      if (drop.y > other.y) Object.assign(other, { x: drop.x, y: drop.y });
      other.radius = Math.min(11, Math.cbrt(other.radius ** 3 + drop.radius ** 3));
      other.stuck = 0;
    }
  }
  return kept;
}
