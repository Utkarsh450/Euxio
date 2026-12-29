import { scoreItem } from './command-search.score';
import type { SearchItem } from './command-search.types';

/** The best matches first. Equally good ones, and an empty search, keep their order. */
export function searchItems<Item extends Pick<SearchItem, 'name' | 'description' | 'keywords'>>(
  items: readonly Item[],
  query: string,
): Item[] {
  return items
    .map((item) => ({ item, score: scoreItem(query, item) }))
    .filter(({ score }) => score > 0)
    .toSorted((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

/** What to show before anyone types: the last viewed ones, or else the newest. */
export function startItems(items: readonly SearchItem[], recent: readonly string[]) {
  const viewed = recent.flatMap((slug) => items.find((item) => item.slug === slug) ?? []);
  return viewed.length > 0
    ? { isRecent: true, items: viewed }
    : { isRecent: false, items: items.filter(({ isNew }) => isNew) };
}

/** Moves up or down the results and wraps around at the ends. Below 0 nothing is chosen yet. */
export function moveIndex(index: number, step: 1 | -1, count: number): number {
  if (count === 0) return 0;
  if (index < 0) return step === 1 ? 0 : count - 1;
  return (index + step + count) % count;
}
