/** Widths in percent. The last line is short, like the end of a real paragraph. */
export function lineWidths(lines: number): number[] {
  const count = Math.max(0, Math.floor(lines));
  return Array.from({ length: count }, (_, at) => {
    if (count > 1 && at === count - 1) return 58;
    return at % 2 === 0 ? 100 : 92;
  });
}
