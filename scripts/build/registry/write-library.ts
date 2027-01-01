import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import type { LibraryEntry, LibraryItem } from '../../../packages/cli/src/library.types.ts';
import type { ComponentMeta } from '../../../src/registry/demo-kit/component-meta.types.ts';
import { siteConfig } from '../../../src/shared/config/site.config.ts';
import { writeGuide } from './guide.ts';
import type { RegistryItem } from './registry-item.ts';

const cli = new URL('../../../packages/cli/', import.meta.url);
const library = new URL('library/', cli);

/** What the package needs to know about a component. It leaves out what only our website shows. */
export function toLibraryItem({
  name,
  components,
  dependencies,
  files,
  docs,
}: RegistryItem): LibraryItem {
  return {
    name,
    components,
    dependencies,
    // The components folder can have another name, so paths start inside it.
    files: files.map(({ target, content }) => ({
      target: target.replace(/^components\//, ''),
      content,
    })),
    // Not every project has the short @ address.
    usage: docs.replace("'@/", "'./"),
  };
}

/** Puts every component inside the package people install. */
export async function writeLibrary(
  items: readonly RegistryItem[],
  metas: readonly ComponentMeta[],
) {
  const about = new Map(metas.map((meta) => [meta.slug, meta]));
  await rm(library, { recursive: true, force: true });
  await Promise.all(
    ['items/', 'guides/'].map((folder) => mkdir(new URL(folder, library), { recursive: true })),
  );
  const index: LibraryEntry[] = items.map(({ name, title, description }) => ({
    name,
    title,
    description,
    keywords: about.get(name)?.keywords ?? '',
  }));
  await Promise.all([
    copyFile(new URL('theme.css', cli), new URL('theme.css', library)),
    writeFile(new URL('index.json', library), JSON.stringify(index)),
    ...items.map((item) =>
      writeFile(
        new URL(`guides/${item.name}.md`, library),
        writeGuide({ item, hint: about.get(item.name)?.hint, packageName: siteConfig.packageName }),
      ),
    ),
    ...items.map((item) =>
      writeFile(new URL(`items/${item.name}.json`, library), JSON.stringify(toLibraryItem(item))),
    ),
  ]);
}
