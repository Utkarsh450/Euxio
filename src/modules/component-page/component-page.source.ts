import type { ComponentSource } from './component-page.types';

/** The install file, as `scripts/build-registry.ts` writes it. */
interface InstallFile {
  docs: string;
  dependencies: string[];
  files: ComponentSource['files'];
  meta: { version: string; props: ComponentSource['props'] };
}

/** The file with the component first, then its other files, then the shared ones. */
export function orderFiles(slug: string, files: ComponentSource['files']) {
  const rank = ({ target }: { target: string }) => {
    if (!target.startsWith(`components/${slug}/`)) return 2;
    return target.endsWith('.component.tsx') ? 0 : 1;
  };
  return files.toSorted((a, b) => rank(a) - rank(b));
}

export const shortName = (slug: string, target: string) =>
  target.replace(`components/${slug}/`, '').replace(/^components\//, '');

/** Downloads the same file that people install, so the page always shows the real code. */
export async function loadSource(slug: string, signal: AbortSignal): Promise<ComponentSource> {
  const response = await fetch(`/r/${slug}.json`, { signal });
  if (!response.ok) throw new Error(`${slug}: ${response.status}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- our own script writes this file
  const file = (await response.json()) as InstallFile;
  return {
    version: file.meta.version,
    // "motion@15.0.0" and "@scope/name@1.0.0" both lose only their version.
    packages: file.dependencies.map((name) => name.replace(/(?<=.)@.*$/, '')),
    importLine: file.docs,
    props: file.meta.props,
    files: orderFiles(slug, file.files),
  };
}
