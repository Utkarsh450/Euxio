import type { MemoryItem } from './agent-memory.types';

export const clean = (text: string) => text.replaceAll(/\s+/g, ' ').trim();

/** An empty text changes nothing: forgetting has a button of its own. */
export function changed(items: readonly MemoryItem[], id: string, text: string) {
  const next = clean(text);
  const before = items.find((item) => item.id === id);
  if (!next || !before || before.text === next) return items;
  return items.map((item) => (item.id === id ? { ...item, text: next, isNew: false } : item));
}

export interface Forgotten {
  item: MemoryItem;
  at: number;
}

export function forget(items: readonly MemoryItem[], id: string) {
  const at = items.findIndex((item) => item.id === id);
  const item = items[at];
  if (!item) return null;
  return { items: items.filter((one) => one.id !== id), forgotten: { item, at } };
}

/** Puts a line back where it was, also when others have come or gone. */
export function bringBack(items: readonly MemoryItem[], { item, at }: Forgotten) {
  if (items.some(({ id }) => id === item.id)) return items;
  return [...items.slice(0, at), item, ...items.slice(at)];
}

export function countText(count: number): string {
  if (count === 0) return 'Nothing yet';
  return count === 1 ? '1 thing' : `${count} things`;
}
