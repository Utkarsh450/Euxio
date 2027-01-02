/** Columns of the surface inside one icon. */
export const WAVES = 15;

export interface Glass {
  /** How high each column stands above or below the rest, and how fast it moves. */
  rise: Float32Array;
  speed: Float32Array;
  full: number;
}
export const createGlass = (full: number): Glass => ({
  rise: new Float32Array(WAVES),
  speed: new Float32Array(WAVES),
  full,
});

/** The ink sloshes: every column pulls at its neighbors. Returns whether it still moves. */
export function slosh({ rise, speed }: Glass, seconds: number): boolean {
  const steps = Math.max(1, Math.ceil(seconds * 120));
  const step = seconds / steps;
  for (let n = 0; n < steps; n += 1) {
    for (let i = 0; i < WAVES; i += 1) {
      const here = rise[i] ?? 0;
      const [left, right] = [rise[i - 1] ?? here, rise[i + 1] ?? here];
      speed[i] =
        ((speed[i] ?? 0) + ((left + right - here * 2) * 420 - here * 46) * step) * (1 - 2.3 * step);
    }
    for (let i = 0; i < WAVES; i += 1) rise[i] = (rise[i] ?? 0) + (speed[i] ?? 0) * step;
  }
  return rise.some((one, i) => Math.abs(one) + Math.abs(speed[i] ?? 0) * 0.05 > 0.02);
}

/** Something falls into it, at `across` from 0 to 1. */
export function splash({ speed }: Glass, across: number, hard: number) {
  for (let i = 0; i < WAVES; i += 1) {
    const far = (i / (WAVES - 1) - across) * 5;
    speed[i] = (speed[i] ?? 0) + hard * (Math.exp(-far * far) - 0.34);
  }
}

/** The leap of the drop: higher the further it goes, and always about as quick as you look. */
export function leapOf(from: number, to: number) {
  const far = Math.abs(to - from);
  return { lasts: 0.36 + Math.min(0.24, far / 1400), high: 30 + Math.min(44, far * 0.2) };
}
