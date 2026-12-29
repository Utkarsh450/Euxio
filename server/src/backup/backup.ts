import { chmod, mkdir, open, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import { backupName, oldBackups } from './backup.names.ts';
import { runTool, toolEnv } from './backup.tools.ts';

export const KEEP_DAYS = 14;

interface BackupOptions {
  url: string;
  folder: string;
  keepDays?: number;
  now?: Date;
}

/** pg_restore can only read its list when the file is whole. */
const check = async (file: string) => {
  const list = await runTool('pg_restore', ['--list', file]);
  if (!list.includes('TABLE DATA')) throw new Error('The backup has no data in it');
};

/**
 * Saves the whole database in one file that only this account can read. Older ones are deleted
 * only after the new one is checked.
 */
export async function saveBackup({
  url,
  folder,
  keepDays = KEEP_DAYS,
  now = new Date(),
}: BackupOptions) {
  await mkdir(folder, { recursive: true, mode: 0o700 });
  await chmod(folder, 0o700);
  const file = path.join(folder, backupName(now));
  const unfinished = `${file}.part`;
  try {
    // Made first, so nobody else can read it even while it fills.
    await (await open(unfinished, 'w', 0o600)).close();
    await runTool('pg_dump', ['--format=custom', `--file=${unfinished}`], toolEnv(url));
    await check(unfinished);
    await rename(unfinished, file);
  } finally {
    await rm(unfinished, { force: true });
  }
  const removed = oldBackups(await readdir(folder), keepDays, now);
  await Promise.all(removed.map(async (name) => rm(path.join(folder, name))));
  return { file, removed };
}

/** Puts a backup in place of what the database holds now. All of it, or nothing when it fails. */
export async function restoreBackup({ url, file }: { url: string; file: string }) {
  await check(file);
  const env = toolEnv(url);
  await runTool(
    'pg_restore',
    [
      '--clean',
      '--if-exists',
      '--no-owner',
      '--no-privileges',
      '--single-transaction',
      '--exit-on-error',
      `--dbname=${env['PGDATABASE']}`,
      file,
    ],
    env,
  );
}
