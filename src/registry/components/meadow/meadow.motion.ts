export interface Blade {
  x: number;
  /** Pixels. */
  long: number;
  wide: number;
  /** From 0 at the back to 1 at the front. */
  depth: number;
  /** Its own lean, in radians. */
  lean: number;
  bend: number;
  speed: number;
  shade: number;
  /** The size of its flower, or 0. */
  flower: number;
}

export const ROWS = 4;

export function growBlades(width: number, height: number, random: () => number): Blade[] {
  return Array.from({ length: ROWS }, (_, row) => {
    const depth = row / (ROWS - 1);
    const apart = 4.4 + depth * 3.4;
    return Array.from({ length: Math.ceil(width / apart) + 6 }, (__, at): Blade => {
      const tall = 0.62 + random() * 0.38;
      const flower = random() < 0.035 + depth * 0.02;
      return {
        x: (at - 3 + random()) * apart,
        long: height * tall * (1 - depth * 0.34) * (flower ? 1.12 : 1),
        wide: flower ? 1.6 : 2.6 + depth * 3.6 + random() * 1.6,
        depth,
        lean: (random() - 0.5) * 0.5,
        bend: 0,
        speed: 0,
        shade: random(),
        flower: flower ? (9 + depth * 9) * (0.8 + random() * 0.5) : 0,
      };
    });
  }).flat();
}

/** Waves of wind that roll over the field. In radians. */
export const windAt = (x: number, time: number, depth: number) =>
  0.17 * Math.sin(x * 0.0075 - time * 1.5 + depth) +
  0.08 * Math.sin(x * 0.021 - time * 2.7 + depth * 4) +
  0.07;

/** Swings a blade to an angle. Thin air, so it swings back and forth a little. Returns whether it moves. */
export function swingBlade(blade: Blade, goal: number, seconds: number): boolean {
  const steps = Math.max(1, Math.round(seconds * 120));
  for (let step = 0; step < steps; step += 1) {
    const time = seconds / steps;
    blade.speed += ((goal - blade.bend) * 70 - blade.speed * 7) * time;
    blade.bend += blade.speed * time;
  }
  if (Math.abs(goal - blade.bend) + Math.abs(blade.speed) * 0.1 > 0.0015) return true;
  // Exactly there, so that still grass always looks the same.
  blade.bend = goal;
  blade.speed = 0;
  return false;
}

/** The hand parts the grass: blades on both sides lean away from it. */
export function partedBy(
  blade: Blade,
  root: number,
  hand: { x: number; y: number },
  reach: number,
) {
  const x = blade.x + Math.sin(blade.lean) * blade.long * 0.5 - hand.x;
  const top = root - blade.long;
  // Above the grass it touches nothing.
  const touch = Math.max(0, Math.min(1, (hand.y - top + 30) / 70));
  const near = Math.exp(-((x / reach) ** 2));
  return (x < 0 ? -1 : 1) * near * touch * 0.95;
}
