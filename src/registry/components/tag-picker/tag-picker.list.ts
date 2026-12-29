import type { TagOption } from './tag-picker.types';

export type TagEntry = { kind: 'tag'; tag: TagOption } | { kind: 'create'; label: string };

/** What the list shows: tags that fit, and "create" when no tag has exactly this name. */
export function entriesFor(
  options: readonly TagOption[],
  query: string,
  canCreate: boolean,
): TagEntry[] {
  const label = query.trim();
  const wanted = label.toLowerCase();
  const tags = options
    .filter((tag) => tag.label.toLowerCase().includes(wanted))
    .map((tag) => ({ kind: 'tag', tag }) as const);
  const exists = options.some((tag) => tag.label.toLowerCase() === wanted);
  return canCreate && label && !exists ? [...tags, { kind: 'create', label }] : tags;
}

export const toggle = (value: readonly string[], id: string) =>
  value.includes(id) ? value.filter((other) => other !== id) : [...value, id];

/** Tinted for the background, darker or lighter for the text, whichever the theme needs. */
export const tagColors = (color: string) => ({
  backgroundColor: `color-mix(in oklab, ${color} 18%, var(--card))`,
  color: `color-mix(in oklab, ${color} 45%, var(--card-foreground))`,
});
