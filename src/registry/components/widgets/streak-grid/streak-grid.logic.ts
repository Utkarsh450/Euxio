/** Days in a row up to today. A day that has just begun does not end the streak. */
export function streakOf(days: readonly number[]): number {
  const past = days.at(-1) === 0 ? days.slice(0, -1) : days;
  const gap = past.findLastIndex((count) => count <= 0);
  return past.length - 1 - gap;
}

/** From 0 for nothing to 4 for the busiest days. */
export function levelOf(count: number, most: number): number {
  return count <= 0 ? 0 : Math.max(1, Math.ceil((count / Math.max(1, most)) * 4));
}
