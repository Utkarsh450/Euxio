import type { ComponentMeta, ListedComponent } from '@/registry/demo-kit';
import { topics } from './showcase.topics';

/**
 * Names and texts only, so every page can list the components without downloading them.
 * The list is made from the `.meta.ts` files: a new folder is a new component.
 */
const files = import.meta.glob<Record<string, ComponentMeta>>(
  '/src/registry/components/*/*/*.meta.ts',
  { eager: true },
);

function topicAt(path: string) {
  const folder = path.split('/').at(-3);
  const topic = topics.find(({ value }) => value === folder);
  if (!topic) throw new Error(`Add the category of ${path} to showcase.topics.ts`);
  return topic.value;
}

/** The newest first, then by name. */
export const showcaseItems: readonly ListedComponent[] = Object.entries(files)
  .flatMap(([path, file]) => Object.values(file).map((meta) => ({ ...meta, topic: topicAt(path) })))
  .toSorted((a, b) => b.round - a.round || a.name.localeCompare(b.name, 'en'));

export const newestRound = showcaseItems[0]?.round ?? 0;
