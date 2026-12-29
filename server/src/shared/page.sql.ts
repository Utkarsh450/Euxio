import { Prisma } from '../database/generated/client.ts';
import type { Cursor } from './cursor.ts';

/** A time in microseconds, for a cursor. A Date would lose the last three digits. */
export const microseconds = (column: Prisma.Sql) =>
  Prisma.sql`(extract(epoch from ${column}) * 1000000)::bigint::text`;

/** Only what comes after the last page, in a list with the newest first. Everything without a cursor. */
export const after = (column: Prisma.Sql, cursor: Cursor | undefined) =>
  cursor
    ? Prisma.sql`(${column}, id) < (timestamptz 'epoch' + ${cursor.time}::bigint * interval '1 microsecond', ${cursor.id}::uuid)`
    : Prisma.sql`true`;
