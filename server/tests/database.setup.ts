import { Client } from 'pg';
import { connect } from '../src/database/database.ts';
import { migrate } from '../src/database/migrate.ts';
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

  const database = connect(testDatabaseUrl, () => {});
  await migrate(database);
  await database.close();
}
