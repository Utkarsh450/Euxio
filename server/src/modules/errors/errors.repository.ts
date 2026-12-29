import type { Queryable } from '../../database/database.ts';
import type { Cursor } from '../../shared/cursor.ts';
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
export async function addError(db: Queryable, error: NewError): Promise<boolean> {
  const { rows } = await db.query<{ isNew: boolean }>(
    `insert into error_reports (fingerprint, source, message, stack, path, device)
     values ($1, $2, $3, $4, $5, $6)
     on conflict (fingerprint) do update
       set times = error_reports.times + 1, last_seen_at = now(),
         path = excluded.path, device = excluded.device
     returning xmax = 0 as "isNew"`,
    [error.fingerprint, error.source, error.message, error.stack, error.path, error.device],
  );
  return rows[0]?.isNew ?? false;
}

export async function removeOldErrors(db: Queryable) {
  await db.query(
    `delete from error_reports where last_seen_at < now() - make_interval(days => $1)
       or id in (select id from error_reports order by last_seen_at desc, id desc offset $2)`,
    [KEEP_DAYS, KEEP_AT_MOST],
  );
}

export async function listErrors(
  db: Queryable,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<ErrorRow[]> {
  const { rows } = await db.query<ErrorRow>(
    `select id, source, message, stack, path, device, times,
       first_seen_at as "firstSeenAt", last_seen_at as "lastSeenAt",
       (extract(epoch from last_seen_at) * 1000000)::bigint::text as time
     from error_reports
     where $1::bigint is null
       or (last_seen_at, id) < (timestamptz 'epoch' + $1::bigint * interval '1 microsecond', $2::uuid)
     order by last_seen_at desc, id desc
     limit $3`,
    [after?.time ?? null, after?.id ?? null, limit],
  );
  return rows;
}

/** Someone fixed it. When it happens again, it comes back as a new one. */
export async function removeError(db: Queryable, id: string): Promise<boolean> {
  const { rowCount } = await db.query('delete from error_reports where id = $1', [id]);
  return Boolean(rowCount);
}
