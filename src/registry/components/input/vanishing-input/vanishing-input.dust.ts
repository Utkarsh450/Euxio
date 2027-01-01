export interface Grain {
  x: number;
  y: number;
  /** Pixels in a second. */
  driftX: number;
  driftY: number;
  /** Seconds before this grain lets go. The right side goes first. */
  delay: number;
}

/** Seconds from the first grain to the last. */
const SWEEP = 0.35;
/** Seconds one grain stays visible once it moves. */
const LIFE = 0.45;
export const DUST_SECONDS = SWEEP + LIFE;

/** One grain for each visible point of a picture of the text. */
export function grainsFrom(
  alpha: Uint8ClampedArray,
  width: number,
  step: number,
  random: () => number,
): Grain[] {
  const height = width === 0 ? 0 : alpha.length / 4 / width;
  const grains: Grain[] = [];
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if ((alpha[(y * width + x) * 4 + 3] ?? 0) > 90) {
        grains.push({
          x,
          y,
          driftX: 10 + random() * 50,
          driftY: (random() - 0.6) * 60,
          delay: 0,
        });
      }
    }
  }
  const end = grains.reduce((most, grain) => Math.max(most, grain.x), 1);
  return grains.map((grain) => ({ ...grain, delay: (1 - grain.x / end) * SWEEP }));
}

/** Where a grain is after some seconds, and how visible. */
export function grainAt(grain: Grain, seconds: number) {
  const time = Math.max(0, seconds - grain.delay);
  return {
    x: grain.x + grain.driftX * time,
    y: grain.y + grain.driftY * time,
    opacity: Math.max(0, 1 - time / LIFE),
  };
}
