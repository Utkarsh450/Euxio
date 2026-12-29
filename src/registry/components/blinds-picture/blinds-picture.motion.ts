export interface Slat {
  /** Radians. 0 shows the front and half a turn shows the back. */
  angle: number;
  speed: number;
  /** Where it should stand, without the hand. */
  goal: number;
  /** Seconds until it starts to turn. */
  wait: number;
}

export const newSlats = (count: number, goal = 0): Slat[] =>
  Array.from({ length: count }, () => ({ angle: goal, speed: 0, goal, wait: 0 }));

/** Turns all of them by half a turn, one after the other from the place that was hit. */
export function rollOver(slats: readonly Slat[], from: number, goal: number, between = 0.028) {
  for (const [at, slat] of slats.entries()) {
    slat.goal = goal;
    slat.wait = Math.abs(at + 0.5 - from * slats.length) * between;
  }
}

/** Slats near the hand open a little, in opposite ways on its two sides. */
export function peek(at: number, count: number, hand: number | null): number {
  if (hand === null) return 0;
  const off = (at + 0.5) / count - hand;
  return Math.exp(-((off / 0.13) ** 2)) * 0.95;
}

/** Turns a slat with a soft swing at its end. Returns whether it still moves. */
export function turnSlat(slat: Slat, extra: number, seconds: number): boolean {
  if (slat.wait > 0) {
    slat.wait -= seconds;
    return true;
  }
  const goal = slat.goal + extra;
  const steps = Math.max(1, Math.round(seconds * 120));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    slat.speed += ((goal - slat.angle) * 90 - slat.speed * 13) * time;
    slat.angle += slat.speed * time;
  }
  if (Math.abs(goal - slat.angle) + Math.abs(slat.speed) * 0.1 > 0.002) return true;
  slat.angle = goal;
  slat.speed = 0;
  return false;
}
