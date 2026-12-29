import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import packageJson from '../package.json' with { type: 'json' };
import type { ComponentMeta } from '../src/registry/demo-kit/component-meta.types.ts';
import { createItem } from './registry/registry-item.ts';
import { writeLibrary } from './registry/write-library.ts';

/** Reads every component once, for the code on our website and for the package people install. */
const root = new URL('../', import.meta.url);
const registry = new URL('src/registry/', root);
const output = new URL('public/r/', root);

const read = (file: string) => {
  const url = new URL(file, registry);
  return existsSync(url) && statSync(url).isFile() ? readFileSync(url, 'utf8') : null;
};
const slugs = (await readdir(new URL('components/', registry), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map(({ name }) => name)
  .toSorted();

const items = await Promise.all(
  slugs.map(async (slug) => {
    const module: Record<string, ComponentMeta> = await import(
      new URL(`components/${slug}/${slug}.meta.ts`, registry).href
    );
    const meta = Object.values(module)[0];
    if (!meta) throw new Error(`${slug}.meta.ts exports nothing`);
    if (meta.slug !== slug) throw new Error(`${slug}.meta.ts says its slug is ${meta.slug}`);
    return createItem({ meta, read, versions: packageJson.dependencies });
  }),
);

// Only generated files live here, so removed components disappear too.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(
  items.map((item) =>
    writeFile(new URL(`${item.name}.json`, output), `${JSON.stringify(item, null, 2)}\n`),
  ),
);
await writeLibrary(items);
process.stdout.write(`Wrote ${items.length} components\n`);
