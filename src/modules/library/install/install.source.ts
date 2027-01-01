import type { Usable } from '@/modules/library/frameworks';

interface InstallFile {
  docs: string;
  meta: { props: Usable['props'] };
}

/** Reads what the example needs from the same file that people install. */
export async function loadUsable(slug: string, signal: AbortSignal): Promise<Usable> {
  const response = await fetch(`/r/${slug}.json`, { signal });
  if (!response.ok) throw new Error(`${slug}: ${response.status}`);
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- our own script writes this file
  const { docs, meta } = (await response.json()) as InstallFile;
  return { importLine: docs, props: meta.props };
}
