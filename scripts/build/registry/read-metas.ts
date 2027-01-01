import type {
  ComponentMeta,
  ListedComponent,
} from '../../../src/registry/demo-kit/component-meta.types.ts';
import { findComponents, folderOf } from './find-components.ts';

const registry = new URL('../../../src/registry/', import.meta.url);

/** What every component says about itself. For scripts and browser tests: Vite is not there. */
export async function readMetas(): Promise<ListedComponent[]> {
  const found = await findComponents();
  return Promise.all(
    found.map(async ({ slug, topic }) => {
      const file: Record<string, ComponentMeta> = await import(
        new URL(`${folderOf({ slug, topic })}/${slug}.meta.ts`, registry).href
      );
      const meta = Object.values(file)[0];
      if (!meta) throw new Error(`${slug}.meta.ts exports nothing`);
      if (meta.slug !== slug) throw new Error(`${slug}.meta.ts says its slug is ${meta.slug}`);
      return { ...meta, topic };
    }),
  );
}
