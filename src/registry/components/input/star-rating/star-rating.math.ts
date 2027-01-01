/** The star under the pointer. Outside the bar it is the first or the last one. */
export function starAt(x: number, width: number, count: number): number {
  if (width <= 0) return 1;
  return Math.min(count, Math.max(1, Math.ceil((x / width) * count)));
}

/** Cuts the colored layer off after `filled` stars. */
export function clipFor(filled: number, count: number): string {
  const rest = 100 - (Math.min(count, Math.max(0, filled)) / count) * 100;
  return `inset(0% ${Math.round(rest * 100) / 100}% 0% 0% round 18px)`;
}

export const nameOf = (star: number, word = '') =>
  `${star} ${star === 1 ? 'star' : 'stars'}${word && `, ${word}`}`;
