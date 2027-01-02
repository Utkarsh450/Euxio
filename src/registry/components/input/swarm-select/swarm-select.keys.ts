/** The next option that begins with what was typed. Typing one letter again goes on to the next. */
export function typedIndex(labels: readonly string[], typed: string, from: number): number {
  const small = typed.toLowerCase();
  const isSame = new Set(small).size === 1;
  const word = isSame ? small.slice(0, 1) : small;
  const start = isSame ? from + 1 : from;
  for (let step = 0; step < labels.length; step += 1) {
    const index = (start + step) % labels.length;
    if (labels[index]?.toLowerCase().startsWith(word)) return index;
  }
  return -1;
}
