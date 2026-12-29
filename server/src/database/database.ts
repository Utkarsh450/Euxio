import { Pool, type PoolClient } from 'pg';

/** Runs queries: the pool, or one connection inside a transaction. */
export type Queryable = Pick<PoolClient, 'query'>;

export interface Database extends Queryable {
  /** Everything inside happens together, or not at all. */
  transaction: <Result>(work: (client: Queryable) => Promise<Result>) => Promise<Result>;
  close: () => Promise<void>;
}

export function connect(url: string, onIdleError: (error: Error) => void): Database {
  const pool = new Pool({
    connectionString: url,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 10_000,
  });
  // Without this, a restart of Postgres would end the server too.
  pool.on('error', onIdleError);

  return {
    query: pool.query.bind(pool),
    async transaction(work) {
      const client = await pool.connect();
      let broken = false;
      try {
        await client.query('begin');
        const result = await work(client);
        await client.query('commit');
        return result;
      } catch (error) {
        await client.query('rollback').catch(() => {
          broken = true;
        });
        throw error;
      } finally {
        client.release(broken);
      }
    },
    close: async () => pool.end(),
  };
}
