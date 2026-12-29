import type { CommandGroup, CommandItem } from './command-menu.types';

/** How well an item fits: 0 is the best, null is not at all. */
export function rank(item: CommandItem, query: string): number | null {
  const wanted = query.trim().toLowerCase();
  const label = item.label.toLowerCase();
  if (label.startsWith(wanted)) return 0;
  if (label.includes(` ${wanted}`)) return 1;
  if (label.includes(wanted)) return 2;
  if (item.keywords?.toLowerCase().includes(wanted)) return 3;
  // The letters in the right order, for example "np" for "New project".
  let from = 0;
  for (const letter of wanted.replaceAll(' ', '')) {
    const at = label.indexOf(letter, from);
    if (at === -1) return null;
    from = at + 1;
  }
  return 4;
}

/** The groups with what fits, best first. Empty groups disappear. */
export function searchGroups(groups: readonly CommandGroup[], query: string): CommandGroup[] {
  if (!query.trim()) return [...groups];
  return groups
    .map(({ label, items }) => {
      const found = items.flatMap((item) => {
        const score = rank(item, query);
        return score === null ? [] : [{ item, score }];
      });
      const best = Math.min(...found.map(({ score }) => score));
      const sorted = found.toSorted((a, b) => a.score - b.score).map(({ item }) => item);
      return { label, items: sorted, best };
    })
    .filter(({ items }) => items.length > 0)
    .toSorted((a, b) => a.best - b.best)
    .map(({ label, items }) => ({ label, items }));
}
