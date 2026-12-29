import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { LibraryFile } from './library.types.ts';

/** Shared code of our components. */
export const CORE = 'interaction-core';
const RECORD = `${CORE}/.installed.json`;

/** What we wrote last time, by file. It tells our own text from changes people made. */
export type InstallRecord = Record<string, string>;

export type FileState = 'new' | 'same' | 'outdated' | 'changed';

const printOf = (text: string) =>
  // Git may turn line ends around, which is not a change people made.
  createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex').slice(0, 16);

export async function readRecord(folder: string): Promise<InstallRecord> {
  const file = path.join(folder, RECORD);
  return existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : {};
}

/** Compares a file in the project with ours. */
export async function stateOf(
  folder: string,
  file: LibraryFile,
  record: InstallRecord,
): Promise<FileState> {
  const full = path.join(folder, file.target);
  if (!existsSync(full)) return 'new';
  const print = printOf(await readFile(full, 'utf8'));
  if (print === printOf(file.content)) return 'same';
  return print === record[file.target] ? 'outdated' : 'changed';
}

export async function writeFiles(folder: string, files: readonly LibraryFile[]) {
  const record = await readRecord(folder);
  for (const { target, content } of files) {
    const full = path.join(folder, target);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, content);
    record[target] = printOf(content);
  }
  await mkdir(path.join(folder, CORE), { recursive: true });
  const sorted = Object.fromEntries(
    Object.entries(record).toSorted(([a], [b]) => (a < b ? -1 : 1)),
  );
  await writeFile(path.join(folder, RECORD), `${JSON.stringify(sorted, null, 2)}\n`);
}
