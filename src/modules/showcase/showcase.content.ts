import type { ComponentMeta } from '@/registry/demo-kit';

/**
 * Names and texts only, so every page can list the components without downloading them.
 * The list is made from the `.meta.ts` files: a new folder is a new component.
 */
const files = import.meta.glob<Record<string, ComponentMeta>>(
  '/src/registry/components/*/*.meta.ts',
  { eager: true },
);

/** The newest first, then by name. */
export const showcaseItems: readonly ComponentMeta[] = Object.values(files)
  .flatMap((file) => Object.values(file))
  .toSorted((a, b) => b.round - a.round || a.name.localeCompare(b.name, 'en'));

export const newestRound = showcaseItems[0]?.round ?? 0;
