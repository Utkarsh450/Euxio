import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { build, type Rolldown } from 'vite';
import { CORE } from '../../../packages/cli/src/files.ts';
import type { LibraryItem } from '../../../packages/cli/src/library.types.ts';
import { themeFor } from '../../../packages/cli/src/theme.ts';

const ENTRY = 'virtual:page/';
const STYLES = 'page-styles';

/**
 * A page without a build tool gets files that run as they are, and one style sheet. The reset stays
 * inside our components and skips what people put into them, so the rest of the page keeps its look.
 */
async function pageStyles(root: string) {
  const [theme, reset] = await Promise.all([
    readFile(path.join(root, 'packages/cli/theme.css'), 'utf8'),
    readFile(path.join(root, 'node_modules/tailwindcss/preflight.css'), 'utf8'),
  ]);
  return `@import 'tailwindcss/theme';
@source '${root}/src/registry/core/**/*.{ts,tsx}';
@source '${root}/src/registry/components/**/*.{ts,tsx}';
@source not '${root}/src/registry/**/*.{demo,example,test}.tsx';
${themeFor(theme, '')}
@scope ([data-interaction]) to ([data-page-node]) {
${reset}
}
@tailwind utilities source(none);
`;
}

/** Every file a component needs, found by following its imports. */
function filesOf(first: string, chunks: ReadonlyMap<string, Rolldown.OutputChunk>) {
  const found = new Set<string>();
  const visit = (name: string) => {
    const chunk = chunks.get(name);
    if (!chunk || found.has(name)) return;
    found.add(name);
    for (const next of [...chunk.imports, ...chunk.dynamicImports]) visit(next);
  };
  visit(first);
  return [...found];
}

export async function buildPages({
  root,
  items,
  folders,
  output,
}: {
  root: string;
  items: readonly LibraryItem[];
  /** Where each component is, from src/registry. */
  folders: ReadonlyMap<string, string>;
  output: string;
}) {
  const styles = path.join(root, 'node_modules/.cache', `${STYLES}.css`);
  await mkdir(path.dirname(styles), { recursive: true });
  await writeFile(styles, await pageStyles(root));
  const result = await build({
    root,
    configFile: false,
    logLevel: 'warn',
    define: { 'process.env.NODE_ENV': '"production"' },
    resolve: { alias: { '@': path.join(root, 'src') } },
    plugins: [
      tailwindcss(),
      {
        name: 'page-entries',
        resolveId: (id) => (id.startsWith(ENTRY) ? `\0${id}` : null),
        load(id) {
          if (!id.startsWith(`\0${ENTRY}`)) return null;
          const name = id.slice(ENTRY.length + 1);
          return `export * from '@/registry/${folders.get(name)}';\nexport { mount } from '@/registry/core/mount';`;
        },
      },
    ],
    build: {
      write: false,
      copyPublicDir: false,
      target: 'es2022',
      modulePreload: false,
      rolldownOptions: {
        // 'use client' is for servers. These files never see one.
        onwarn: (warning, warn) => {
          if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning);
        },
        preserveEntrySignatures: 'strict',
        input: {
          ...Object.fromEntries(items.map(({ name }) => [name, `${ENTRY}${name}`])),
          [STYLES]: styles,
        },
        output: {
          entryFileNames: '[name]/[name].js',
          chunkFileNames: `${CORE}/[name]-[hash].js`,
          assetFileNames: `${CORE}/styles[extname]`,
        },
      },
    },
  });
  const parts = [result].flat().flatMap((one) => ('output' in one ? one.output : []));
  const chunks = new Map(
    parts.flatMap((part) => (part.type === 'chunk' ? [[part.fileName, part] as const] : [])),
  );
  const sheet = parts.find((part) => part.type === 'asset' && part.fileName.endsWith('.css'));
  if (!sheet) throw new Error('The page files have no style sheet');

  await rm(output, { recursive: true, force: true });
  const index = Object.fromEntries(
    items.map(({ name }) => [name, [...filesOf(`${name}/${name}.js`, chunks), sheet.fileName]]),
  );
  const contents = new Map([
    ...[...chunks].map(([name, { code }]) => [name, code] as const),
    [sheet.fileName, sheet.type === 'asset' ? String(sheet.source) : ''] as const,
  ]);
  await Promise.all(
    [...new Set(Object.values(index).flat())].map(async (name) => {
      await mkdir(path.dirname(path.join(output, name)), { recursive: true });
      await writeFile(path.join(output, name), contents.get(name) ?? '');
    }),
  );
  await writeFile(path.join(output, 'index.json'), JSON.stringify(index));
}
