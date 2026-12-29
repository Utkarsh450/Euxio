import type { Queryable } from '../../database/database.ts';
import type { Cursor } from '../../shared/cursor.ts';
import { userColumns } from '../users/users.repository.ts';
import { userSchema, type User } from '../users/users.schema.ts';
import { hashToken, makeToken } from './sessions.token.ts';

export const SESSION_DAYS = 30;
/** Often enough to be useful, and seldom enough that visits cost no writing. */
const SEEN_EVERY_MINUTES = 5;
const CLEAN_AT_ONCE = 100;

export interface SessionRow {
  id: string;
  userAgent: string | null;
  createdAt: Date;
  lastSeenAt: Date;
  tokenHash: Buffer;
  /** The time of the login in microseconds. A Date would lose the last three digits. */
  time: string;
}

/** Opens a login next to the person's other ones, which all stay open. Returns the token. */
export async function openSession(db: Queryable, userId: string, userAgent: string | undefined) {
  const token = makeToken();
  await removeExpired(db);
  await db.query(
    `insert into sessions (user_id, token_hash, user_agent, expires_at)
     values ($1, $2, $3, now() + make_interval(days => $4))`,
    [userId, hashToken(token), userAgent?.slice(0, 400) ?? null, SESSION_DAYS],
  );
  return token;
}

/** Every login clears away a few that ran out, of anyone. Two at once skip each other's rows. */
async function removeExpired(db: Queryable) {
  await db.query(
    `delete from sessions where id in (
       select id from sessions where expires_at <= now()
       order by expires_at limit $1 for update skip locked
     )`,
    [CLEAN_AT_ONCE],
  );
}

/** The person who is logged in with this token, or null. */
export async function findSessionUser(db: Queryable, token: string): Promise<User | null> {
  const { rows } = await db.query(
    `select ${userColumns} from sessions join users on users.id = sessions.user_id
     where token_hash = $1 and expires_at > now() and users.status = 'active'`,
    [hashToken(token)],
  );
  return rows[0] ? userSchema.parse(rows[0]) : null;
}

/** Notes that this device was here. */
export async function markSeen(db: Queryable, token: string) {
  await db.query(
    `update sessions set last_seen_at = now()
     where token_hash = $1 and last_seen_at < now() - make_interval(mins => $2)`,
    [hashToken(token), SEEN_EVERY_MINUTES],
  );
}

/** The person's open logins, the newest first, from the place where the last page ended. */
export async function listSessions(
  db: Queryable,
  userId: string,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<SessionRow[]> {
  const { rows } = await db.query<SessionRow>(
    `select id, user_agent as "userAgent", created_at as "createdAt", last_seen_at as "lastSeenAt",
       token_hash as "tokenHash", (extract(epoch from created_at) * 1000000)::bigint::text as time
     from sessions
     where user_id = $1 and expires_at > now()
       and ($2::bigint is null
         or (created_at, id) < (timestamptz 'epoch' + $2::bigint * interval '1 microsecond', $3::uuid))
     order by created_at desc, id desc
     limit $4`,
    [userId, after?.time ?? null, after?.id ?? null, limit],
  );
  return rows;
}

export async function closeSession(db: Queryable, token: string) {
  await db.query('delete from sessions where token_hash = $1', [hashToken(token)]);
}

/** Closes one login, only if it is the person's own. Returns the hashes of what was closed. */
export async function closeSessionById(db: Queryable, userId: string, id: string) {
  const { rows } = await db.query<{ hash: Buffer }>(
    'delete from sessions where id = $1 and user_id = $2 returning token_hash as hash',
    [id, userId],
  );
  return rows.map(({ hash }) => hash);
}

/** Closes all logins of the person but this one. */
export async function closeOtherSessions(db: Queryable, userId: string, token: string) {
  const { rows } = await db.query<{ hash: Buffer }>(
    'delete from sessions where user_id = $1 and token_hash <> $2 returning token_hash as hash',
    [userId, hashToken(token)],
  );
  return rows.map(({ hash }) => hash);
}
