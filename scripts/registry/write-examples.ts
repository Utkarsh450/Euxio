import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { root } from './commands.ts';
import { findComponents, folderOf } from './find-components.ts';

/** Inside a component an example imports from its own folder. In an app that folder is elsewhere. */
export const inApp = (slug: string, example: string) =>
  example.replaceAll("from '.'", `from '../components/${slug}'`);

/** One page with every example, for an app that has installed the components. */
export function examplesPage(slugs: readonly string[]): string {
  const imports = slugs.map(
    (slug, at) => `import { Example as Example${at} } from './examples/${slug}';`,
  );
  const shown = slugs.map((_, at) => `      <Example${at} />`);
  return `${imports.join('\n')}

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center gap-12 p-10 md:grid-cols-2">
${shown.join('\n')}
    </main>
  );
}
`;
}

/** Puts the `.example.tsx` files into an app, and returns the page that shows them all. */
export async function writeExamples(app: string): Promise<string> {
  const examples = (await findComponents())
    .map((found) => ({
      slug: found.slug,
      file: path.join(root, `src/registry/${folderOf(found)}/${found.slug}.example.tsx`),
    }))
    .filter(({ file }) => existsSync(file));
  if (examples.length === 0) throw new Error('Found no examples');
  await mkdir(path.join(app, 'src/examples'), { recursive: true });
  await Promise.all(
    examples.map(async ({ slug, file }) =>
      writeFile(
        path.join(app, `src/examples/${slug}.tsx`),
        inApp(slug, await readFile(file, 'utf8')),
      ),
    ),
  );
  return examplesPage(examples.map(({ slug }) => slug));
}
