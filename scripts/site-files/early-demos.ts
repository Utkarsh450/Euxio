import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

/** What Vite writes about each finished file: its name, and the files it cannot start without. */
export type BuildManifest = Record<string, { file: string; imports?: string[] }>;

/** The category is in the path too, and only the build knows it. */
const demoOf = (slug: string, manifest: BuildManifest) =>
  Object.keys(manifest).find((key) => key.endsWith(`/${slug}/${slug}.demo.tsx`));

/** The component a finished page shows. Its link to the Markdown version names it. */
export const componentIn = (html: string): string | null =>
  /<link[^>]*href="[^"]*\/components\/([a-z0-9-]+)\.md"/.exec(html)?.[1] ?? null;

/** Every file a demo needs before it can be drawn. */
export function filesFor(slug: string, manifest: BuildManifest): string[] {
  const seen = new Set<string>();
  const visit = (key: string) => {
    const entry = manifest[key];
    if (!entry || seen.has(entry.file)) return;
    seen.add(entry.file);
    entry.imports?.forEach(visit);
  };
  const demo = demoOf(slug, manifest);
  if (demo) visit(demo);
  return [...seen].filter((file) => file.endsWith('.js'));
}

/** Asks for the files together with those of the page, and only once. */
export function withEarlyFiles(html: string, files: readonly string[]): string {
  const links = files
    .map((file) => `/${file}`)
    .filter((href) => !html.includes(`rel="modulepreload" href="${href}"`))
    .map((href) => `<link rel="modulepreload" href="${href}"/>`);
  return html.replace('</head>', () => `${links.join('')}</head>`);
}

/**
 * A demo is only downloaded when the page asks for it, which is after the whole app has started.
 * Naming its files in the page lets the browser fetch both at the same time.
 */
export async function askForDemosEarly(folder: string, manifest: BuildManifest): Promise<number> {
  const root = path.join(folder, 'components');
  const names = await readdir(root, { recursive: true });
  const changed = await Promise.all(
    names
      .filter((name) => path.basename(name) === 'index.html')
      .map(async (name) => {
        const file = path.join(root, name);
        const html = await readFile(file, 'utf8');
        const slug = componentIn(html);
        const files = slug ? filesFor(slug, manifest) : [];
        if (files.length === 0) return false;
        await writeFile(file, withEarlyFiles(html, files));
        return true;
      }),
  );
  return changed.filter(Boolean).length;
}
