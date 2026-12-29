import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { Client } from 'pg';
import { testDatabaseUrl } from './test-env.ts';

/** Makes the test database when it is missing, then brings it up to date. */
export default async function setup() {
  const address = new URL(testDatabaseUrl);
  const name = address.pathname.slice(1);
  address.pathname = '/postgres';
  const admin = new Client({ connectionString: address.href });
  await admin.connect();
  const { rowCount } = await admin.query('select 1 from pg_database where datname = $1', [name]);
  if (!rowCount) await admin.query(`create database ${admin.escapeIdentifier(name)}`);
  await admin.end();

  await promisify(execFile)('pnpm', ['run', 'migrate'], {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    // Never the database that server/.env names.
    env: { ...process.env, DATABASE_URL: testDatabaseUrl, DATABASE_URL_UNPOOLED: testDatabaseUrl },
  });
}
