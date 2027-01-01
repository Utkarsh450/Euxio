import { arrowIndex } from '@/registry/core/arrow-keys';
import type { ContextMenuItem } from './context-menu.types';

/** The row for a key: arrows, Home, End, or the first letter of a name. */
export function rowForKey(
  key: string,
  now: number,
  items: readonly Pick<ContextMenuItem, 'label'>[],
): number | undefined {
  const next = arrowIndex(key, now, items.length);
  if (next !== undefined) return next;
  if (key.length !== 1 || key === ' ') return undefined;
  const letter = key.toLowerCase();
  // Starts after the current row, so the same letter goes to the next match.
  for (let step = 1; step <= items.length; step += 1) {
    const index = (Math.max(-1, now) + step) % items.length;
    if (items[index]?.label.toLowerCase().startsWith(letter)) return index;
  }
  return undefined;
}

export const isMenuKey = (event: { key: string; shiftKey: boolean }) =>
  event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey);
