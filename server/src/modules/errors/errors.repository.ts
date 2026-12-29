import type { Db } from '../../database/database.ts';
import { Prisma } from '../../database/generated/client.ts';
import type { Cursor } from '../../shared/cursor.ts';
import { after as isAfter, microseconds } from '../../shared/page.sql.ts';
import type { ErrorReport } from './errors.schema.ts';

const KEEP_DAYS = 90;
/** Someone who sends nonsense can fill a list, but never the disk. */
const KEEP_AT_MOST = 500;

export interface NewError {
  fingerprint: Buffer;
  source: ErrorReport['source'];
  message: string;
  stack: string | null;
  path: string;
  device: string | null;
}

export interface ErrorRow extends Omit<ErrorReport, 'firstSeenAt' | 'lastSeenAt'> {
  firstSeenAt: Date;
  lastSeenAt: Date;
  time: string;
}

/** Adds a problem, or counts it once more. Says whether it is a new one. */
export async function addError(db: Db, error: NewError): Promise<boolean> {
  const [added] = await db.$queryRaw<{ isNew: boolean }[]>`
    insert into error_reports (fingerprint, source, message, stack, path, device)
    values (${error.fingerprint}, ${error.source}, ${error.message}, ${error.stack}, ${error.path}, ${error.device})
    on conflict (fingerprint) do update
      set times = error_reports.times + 1, last_seen_at = now(),
        path = excluded.path, device = excluded.device
    returning xmax = 0 as "isNew"`;
  return added?.isNew ?? false;
}

export async function removeOldErrors(db: Db) {
  await db.$executeRaw`
    delete from error_reports where last_seen_at < now() - make_interval(days => ${KEEP_DAYS}::int)
      or id in (select id from error_reports order by last_seen_at desc, id desc offset ${KEEP_AT_MOST})`;
}

export async function listErrors(
  db: Db,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<ErrorRow[]> {
  const lastSeenAt = Prisma.sql`last_seen_at`;
  return db.$queryRaw<ErrorRow[]>`
    select id, source, message, stack, path, device, times,
      first_seen_at as "firstSeenAt", last_seen_at as "lastSeenAt",
      ${microseconds(lastSeenAt)} as time
    from error_reports
    where ${isAfter(lastSeenAt, after)}
    order by last_seen_at desc, id desc
    limit ${limit}`;
}

/** Someone fixed it. When it happens again, it comes back as a new one. */
export async function removeError(db: Db, id: string): Promise<boolean> {
  const { count } = await db.errorReport.deleteMany({ where: { id } });
  return count > 0;
}
