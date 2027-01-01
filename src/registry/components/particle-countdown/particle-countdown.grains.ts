export interface Point {
  x: number;
  y: number;
}
export interface Grain extends Point {
  homeX: number;
  homeY: number;
  speedX: number;
  speedY: number;
  /** From 0 to 1. Decides its color and how lively it is. */
  luck: number;
}

/** Every filled spot of a picture, `step` pixels apart. */
export function spotsIn(
  data: ArrayLike<number>,
  width: number,
  height: number,
  step: number,
): Point[] {
  const spots: Point[] = [];
  for (let y = Math.floor(step / 2); y < height; y += step) {
    for (let x = Math.floor(step / 2); x < width; x += step) {
      if ((data[(y * width + x) * 4 + 3] ?? 0) > 120) spots.push({ x, y });
    }
  }
  return spots;
}

/**
 * Gives every grain a place in the new number. There are always as many grains as places: new ones
 * begin where an old one is, and those that are too many are gone.
 */
export function resettle(
  grains: readonly Grain[],
  spots: readonly Point[],
  random: () => number,
): Grain[] {
  return spots.map(({ x, y }, index) => {
    const old = grains[Math.floor((index * grains.length) / spots.length)];
    const luck = old?.luck ?? random();
    const from = old ?? { x, y, speedX: 0, speedY: 0 };
    return {
      x: from.x,
      y: from.y,
      speedX: from.speedX,
      speedY: from.speedY,
      homeX: x,
      homeY: y,
      luck: index < grains.length ? luck : random(),
    };
  });
}

/** Throws them away from the middle of their number. */
export function throwAll(
  grains: readonly Grain[],
  middle: Point,
  power: number,
  random: () => number,
) {
  for (const grain of grains) {
    const turn = Math.atan2(grain.y - middle.y, grain.x - middle.x) + (random() - 0.5) * 1.6;
    const speed = power * (0.25 + random() * 0.9);
    grain.speedX += Math.cos(turn) * speed;
    grain.speedY += Math.sin(turn) * speed - power * 0.18;
  }
}

/** One moment of pulling home. Returns whether anything still moves. */
export function settle(grains: readonly Grain[], seconds: number): boolean {
  let moves = false;
  for (const grain of grains) {
    const pull = 70 + grain.luck * 60;
    grain.speedX += (grain.homeX - grain.x) * pull * seconds;
    grain.speedY += (grain.homeY - grain.y) * pull * seconds;
    const calm = Math.exp(-seconds * (11 + grain.luck * 4));
    grain.speedX *= calm;
    grain.speedY *= calm;
    grain.x += grain.speedX * seconds;
    grain.y += grain.speedY * seconds;
    if (Math.abs(grain.speedX) + Math.abs(grain.speedY) > 1.5) moves = true;
  }
  if (!moves) {
    for (const grain of grains) {
      grain.x = grain.homeX;
      grain.y = grain.homeY;
    }
  }
  return moves;
}
