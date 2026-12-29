import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PrismaClient, type Prisma } from './generated/client.ts';

/** The whole database. Every feature gets this one, and opens none of its own. */
export type Database = PrismaClient;

/** Runs queries: the database, or the part of it that belongs to one transaction. */
export type Db = Prisma.TransactionClient;

interface DatabaseOptions {
  /** A resting connection broke. Without this, a restart of Postgres would end the server too. */
  onIdleError: (error: Error) => void;
  /** Hears about every query. For tests that count them. */
  onQuery?: (sql: string) => void;
  /** Connections at the same time. Few where many copies of the server run side by side. */
  max?: number;
}

export function connect(
  url: string,
  { onIdleError, onQuery, max = 10 }: DatabaseOptions,
): Database {
  const pool = new Pool({
    connectionString: url,
    max,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    // Counted here and not by Postgres, because a pooler does not pass such a setting on.
    query_timeout: 10_000,
  });
  pool.on('error', onIdleError);
  const adapter = new PrismaPg(pool, { disposeExternalPool: true });
  // Only what happened. The long form shows parts of the code and its values.
  const options = {
    adapter,
    errorFormat: 'minimal',
    // A database that sleeps needs a moment to wake up. The usual two seconds would end a login.
    transactionOptions: { maxWait: 10_000, timeout: 15_000 },
  } as const;
  if (!onQuery) return new PrismaClient(options);
  const database = new PrismaClient({ ...options, log: [{ emit: 'event', level: 'query' }] });
  database.$on('query', ({ query }) => onQuery(query));
  return database;
}
