import { Pool, type QueryResultRow } from 'pg';
import { testDatabaseUrl } from './test-env.ts';

/** Looks into the test database past the server, so a test does not depend on the code it checks. */
const pool = new Pool({ connectionString: testDatabaseUrl, max: 2, allowExitOnIdle: true });

export const sql = async <Row extends QueryResultRow>(text: string, values?: unknown[]) =>
  pool.query<Row>(text, values);
