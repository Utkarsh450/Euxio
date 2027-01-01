export const nextWord = (index: number, count: number) => (count === 0 ? 0 : (index + 1) % count);

/** Seconds before each letter starts. Long words do not take longer than short ones. */
export function letterDelay(index: number, count: number): number {
  const all = Math.min(0.18, count * 0.025);
  return count < 2 ? 0 : (index / (count - 1)) * all;
}
