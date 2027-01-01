import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import packageJson from '../../package.json' with { type: 'json' };
import { folderOf } from './registry/find-components.ts';
import { readMetas } from './registry/read-metas.ts';
import { createItem } from './registry/registry-item.ts';
import { writeLibrary } from './registry/write-library.ts';

/** Reads every component once, for the code on our website and for the package people install. */
const root = new URL('../../', import.meta.url);
const registry = new URL('src/registry/', root);
const output = new URL('public/r/', root);

const read = (file: string) => {
  const url = new URL(file, registry);
  return existsSync(url) && statSync(url).isFile() ? readFileSync(url, 'utf8') : null;
};
const metas = await readMetas();
const items = metas.map((meta) =>
  createItem({ meta, folder: folderOf(meta), read, versions: packageJson.dependencies }),
);

// Only generated files live here, so removed components disappear too.
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await Promise.all(
  items.map((item) =>
    writeFile(new URL(`${item.name}.json`, output), `${JSON.stringify(item, null, 2)}\n`),
  ),
);
await writeLibrary(items, metas);
process.stdout.write(`Wrote ${items.length} components\n`);
