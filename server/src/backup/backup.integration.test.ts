import { mkdtemp, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { emptyDatabase } from '../../tests/empty-database.ts';
import { testDatabaseUrl } from '../../tests/test-env.ts';
import { connect, type Database } from '../database/database.ts';
import { restoreBackup, saveBackup } from './backup.ts';

const url = testDatabaseUrl;
let database: Database;
let folder: string;

beforeEach(async () => {
  database = connect(url, () => {});
  await emptyDatabase(database);
  folder = await mkdtemp(path.join(tmpdir(), 'backup-test-'));
});
afterEach(async () => {
  await database.close();
  await rm(folder, { recursive: true, force: true });
});

const addPerson = async (name: string) =>
  database.query('insert into users (email, name) values ($1, $2)', [`${name}@example.com`, name]);
const people = async () =>
  (await database.query<{ name: string }>('select name from users order by name')).rows.map(
    ({ name }) => name,
  );

it('brings back exactly what was there', async () => {
  await addPerson('ada');
  const { file } = await saveBackup({ url, folder });
  await database.query('delete from users');
  await addPerson('mallory');
  await restoreBackup({ url, file });
  expect(await people()).toEqual(['ada']);
  // The rules of the tables are back too.
  await expect(addPerson('ada')).rejects.toThrow(/unique/);
});

it('keeps the file private and leaves nothing half done', async () => {
  const { file } = await saveBackup({ url, folder });
  expect((await stat(file)).mode & 0o777).toBe(0o600);
  await expect(saveBackup({ url: `${url}_missing`, folder })).rejects.toThrow('does not exist');
  expect(await readdir(folder)).toEqual([path.basename(file)]);
});

it('deletes old ones only after a good new one', async () => {
  const old = 'backup-2020-01-01T00-00-00Z.dump';
  await writeFile(path.join(folder, old), '');
  await expect(saveBackup({ url: `${url}_missing`, folder })).rejects.toThrow('does not exist');
  expect(await readdir(folder)).toEqual([old]);
  expect((await saveBackup({ url, folder })).removed).toEqual([old]);
});

it('changes nothing when the file is broken', async () => {
  await addPerson('ada');
  const file = path.join(folder, 'broken.dump');
  await writeFile(file, 'not a backup');
  await expect(restoreBackup({ url, file })).rejects.toThrow('pg_restore failed');
  expect(await people()).toEqual(['ada']);
});
