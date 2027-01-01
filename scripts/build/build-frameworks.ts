import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import packageJson from '../../package.json' with { type: 'json' };
import type { LibraryFile, LibraryItem } from '../../packages/cli/src/library.types.ts';
import { buildPages } from './registry/page-files.ts';
import { plainName, toPlainScript, toPlainTypes, typesName } from './registry/plain-source.ts';
import { findComponents, folderOf } from './registry/find-components.ts';
import { collectSources, targetFor } from './registry/registry-item.ts';

/** Adds what projects without React need to the package people install. Runs after build-registry. */
const root = fileURLToPath(new URL('../../', import.meta.url));
const registry = path.join(root, 'src/registry');
const library = path.join(root, 'packages/cli/library');
const temporary = await mkdtemp(path.join(tmpdir(), 'library-types-'));

const read = (file: string) => {
  const full = path.join(registry, file);
  return existsSync(full) && statSync(full).isFile() ? readFileSync(full, 'utf8') : null;
};
const placeOf = (file: string) => targetFor(file).replace(/^components\//, '');
const json = (file: string, value: unknown) =>
  writeFile(path.join(library, file), JSON.stringify(value));

async function plainFiles(entry: string): Promise<LibraryFile[]> {
  const files = [...collectSources(entry, read).sources].map(async ([file, source]) => {
    const types = await readFile(path.join(temporary, typesName(file)), 'utf8');
    const script = await toPlainScript(file, source);
    return [
      // A file with only types leaves nothing to run.
      ...(/^\s*(?:export \{\s*\};?)?\s*$/.test(script)
        ? []
        : [{ target: plainName(placeOf(file)), content: script }]),
      { target: typesName(placeOf(file)), content: toPlainTypes(file, types) },
    ];
  });
  return (await Promise.all(files)).flat();
}

const versionOf = (name: keyof typeof packageJson.dependencies) =>
  `${name}@${packageJson.dependencies[name]}`;

try {
  const folders = new Map((await findComponents()).map((found) => [found.slug, folderOf(found)]));
  const names = await readdir(path.join(library, 'items'));
  const items = await Promise.all(
    names.map(async (name): Promise<LibraryItem> =>
      JSON.parse(await readFile(path.join(library, 'items', name), 'utf8')),
    ),
  );
  await promisify(execFile)(
    path.join(root, 'node_modules/.bin/tsc'),
    ['-p', 'scripts/build/registry/types.tsconfig.json', '--outDir', temporary],
    { cwd: root },
  );
  await rm(path.join(library, 'plain'), { recursive: true, force: true });
  await mkdir(path.join(library, 'plain'), { recursive: true });
  await Promise.all([
    ...items.map(async (item) =>
      json(`plain/${item.name}.json`, {
        ...item,
        files: await plainFiles(`${folders.get(item.name)}/index.ts`),
      }),
    ),
    plainFiles('core/mount/index.ts').then((files) =>
      json('mount.json', {
        files,
        dependencies: [versionOf('react'), versionOf('react-dom')],
        types: (['@types/react', '@types/react-dom'] as const).map(
          (name) => `${name}@${packageJson.devDependencies[name]}`,
        ),
      }),
    ),
    mkdir(path.join(library, 'adapters'), { recursive: true }).then(async () => {
      const adapters = path.join(root, 'packages/cli/adapters');
      const files = await readdir(adapters);
      await Promise.all(
        files.map((file) =>
          copyFile(path.join(adapters, file), path.join(library, 'adapters', file)),
        ),
      );
    }),
    buildPages({ root, items, folders, output: path.join(library, 'page') }),
  ]);
  process.stdout.write(`Prepared ${items.length} components for other frameworks\n`);
} finally {
  await rm(temporary, { recursive: true, force: true });
}
