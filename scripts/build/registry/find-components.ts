import { readdir } from 'node:fs/promises';
import { topics } from '../../../src/modules/library/showcase/showcase.topics.ts';
import type { ComponentTopic } from '../../../src/registry/demo-kit/component-meta.types.ts';

const components = new URL('../../../src/registry/components/', import.meta.url);

interface FoundComponent {
  slug: string;
  topic: ComponentTopic;
}

async function foldersIn(place: URL): Promise<string[]> {
  const entries = await readdir(place, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map(({ name }) => name);
}

/** Where the files of a component are, from `src/registry`. */
export const folderOf = ({ topic, slug }: FoundComponent) => `components/${topic}/${slug}`;

/** Every component by address, from the folders alone. */
export async function findComponents(): Promise<FoundComponent[]> {
  const known = new Set<string>(topics.map(({ value }) => value));
  const unknown = (await foldersIn(components)).filter((name) => !known.has(name));
  if (unknown.length > 0) throw new Error(`Not a category: ${unknown.join(', ')}`);
  const found = await Promise.all(
    topics.map(async ({ value: topic }) =>
      (await foldersIn(new URL(`${topic}/`, components))).map((slug) => ({ slug, topic })),
    ),
  );
  return found.flat().toSorted((a, b) => (a.slug < b.slug ? -1 : 1));
}
