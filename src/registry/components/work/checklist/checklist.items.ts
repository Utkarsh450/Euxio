import type { ChecklistItem } from './checklist.types';

type Items = readonly ChecklistItem[];

export const toggleItem = (items: Items, id: string): Items =>
  items.map((item) => (item.id === id ? { ...item, done: !item.done } : item));

export const removeItem = (items: Items, id: string): Items =>
  items.filter((item) => item.id !== id);

export function progressText(items: Items): string {
  const done = items.filter((item) => item.done).length;
  if (items.length === 0) return 'Nothing yet';
  return done === items.length ? 'All done' : `${done} of ${items.length} done`;
}
