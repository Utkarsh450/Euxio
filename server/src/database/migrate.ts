import { readdir, readFile } from 'node:fs/promises';
import type { Database } from './database.ts';

const folder = new URL('../../migrations/', import.meta.url);

/** Any fixed number: only one server at a time may change the tables. */
const LOCK = 4_100_001;

/** Runs each file in `migrations` once, in order. Returns the names of the new ones. */
export async function migrate(database: Database): Promise<string[]> {
  const files = (await readdir(folder)).filter((name) => name.endsWith('.sql')).toSorted();
  return database.transaction(async (client) => {
    await client.query('select pg_advisory_xact_lock($1)', [LOCK]);
    await client.query(
      'create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())',
    );
    const { rows } = await client.query<{ name: string }>('select name from schema_migrations');
    const known = new Set(rows.map(({ name }) => name));
    const fresh = files.filter((name) => !known.has(name));
    for (const name of fresh) {
      // One after another, because later files build on earlier ones.
      // oxlint-disable-next-line no-await-in-loop
      await client.query(await readFile(new URL(name, folder), 'utf8'));
      // oxlint-disable-next-line no-await-in-loop
      await client.query('insert into schema_migrations (name) values ($1)', [name]);
    }
    return fresh;
  });
}
