/** Bar widths made from a text: the same text always gives the same bars. Decoration, not a real barcode. */
export function barsOf(code: string, count = 26): number[] {
  let seed = Array.from(code).reduce(
    (sum, letter) => (sum * 31 + (letter.codePointAt(0) ?? 0)) % 9973,
    7,
  );
  return Array.from({ length: count }, () => {
    seed = (seed * 137 + 71) % 9973;
    return 1 + (seed % 3);
  });
}
