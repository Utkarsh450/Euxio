import { readdir } from 'node:fs/promises';
import type { ComponentMeta } from '../../src/registry/demo-kit/component-meta.types.ts';

const components = new URL('../../src/registry/components/', import.meta.url);

/** What every component says about itself, by address. For scripts and browser tests: Vite is not there. */
export async function readMetas(): Promise<ComponentMeta[]> {
  const entries = await readdir(components, { withFileTypes: true });
  const slugs = entries.filter((entry) => entry.isDirectory()).map(({ name }) => name);
  return Promise.all(
    slugs.toSorted().map(async (slug) => {
      const file: Record<string, ComponentMeta> = await import(
        new URL(`${slug}/${slug}.meta.ts`, components).href
      );
      const meta = Object.values(file)[0];
      if (!meta) throw new Error(`${slug}.meta.ts exports nothing`);
      if (meta.slug !== slug) throw new Error(`${slug}.meta.ts says its slug is ${meta.slug}`);
      return meta;
    }),
  );
}
