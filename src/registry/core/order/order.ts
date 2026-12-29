export function moveItem<Item>(items: readonly Item[], from: number, to: number): readonly Item[] {
  const end = Math.min(items.length - 1, Math.max(0, to));
  const moved = items[from];
  if (moved === undefined || from === end) return items;
  const rest = items.filter((_, index) => index !== from);
  return [...rest.slice(0, end), moved, ...rest.slice(end)];
}

/** Where a key sends the row, or undefined for other keys. */
export function keyTarget(key: string, now: number, count: number): number | undefined {
  if (key === 'ArrowUp') return Math.max(0, now - 1);
  if (key === 'ArrowDown') return Math.min(count - 1, now + 1);
  if (key === 'Home') return 0;
  return key === 'End' ? count - 1 : undefined;
}

export const sameOrder = <Item>(one: readonly Item[], other: readonly Item[]) =>
  one.length === other.length && one.every((item, index) => item === other[index]);
