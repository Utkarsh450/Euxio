/** How full each cell is, from 0 to 1. Cells fill one after another. */
export function cellsOf(level: number, count: number): number[] {
  const filled = (Math.min(100, Math.max(0, level)) / 100) * count;
  return Array.from({ length: count }, (_, index) => Math.min(1, Math.max(0, filled - index)));
}

export function accentAt(level: number, charging: boolean) {
  if (charging) return 'green';
  return level <= 20 ? 'red' : 'orange';
}
