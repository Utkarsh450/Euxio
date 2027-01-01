import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const attribute = (html: string, pattern: RegExp) => pattern.exec(html)?.[1] ?? null;

/** The true address of a finished page, or null when nobody should find it in a search. */
export function addressIn(html: string): string | null {
  if (/<meta name="robots" content="[^"]*noindex/.test(html)) return null;
  return attribute(html, /<link rel="canonical" href="([^"]+)"/);
}

/** Reads the finished pages themselves, so this list can't be out of date. */
export async function readPages(folder: string): Promise<string[]> {
  const files = await readdir(folder, { recursive: true });
  const pages = files.filter((file) => path.basename(file) === 'index.html');
  const found = await Promise.all(
    pages.map(async (file) => addressIn(await readFile(path.join(folder, file), 'utf8'))),
  );
  return [...new Set(found.flatMap((address) => address ?? []))].toSorted();
}
