const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

export interface Scale {
  min: number;
  max: number;
  step: number;
}

/** From a value to its place on the bar, 0 to 1. */
export function toRatio(value: number, { min, max }: Scale): number {
  return max <= min ? 0 : clamp((value - min) / (max - min), 0, 1);
}

/** From a place on the bar to the closest value that is allowed. */
export function toValue(ratio: number, { min, max, step }: Scale): number {
  const steps = Math.round((clamp(ratio, 0, 1) * (max - min)) / step);
  // Steps such as 0.1 leave long tails like 0.30000000000000004.
  return clamp(Number((min + steps * step).toFixed(6)), min, max);
}

/** Pixels past an end of the bar: negative on the left, positive on the right, 0 on it. */
export function beyond(x: number, left: number, width: number): number {
  if (x < left) return x - left;
  return Math.max(0, x - left - width);
}
