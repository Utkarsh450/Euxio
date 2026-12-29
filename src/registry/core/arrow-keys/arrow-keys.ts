/** Where the focus goes in a vertical list, or undefined for keys that do not move it. */
export function arrowIndex(key: string, now: number, count: number): number | undefined {
  const last = count - 1;
  if (key === 'ArrowDown') return now >= last ? 0 : now + 1;
  if (key === 'ArrowUp') return now <= 0 ? last : now - 1;
  if (key === 'Home') return 0;
  return key === 'End' ? last : undefined;
}
