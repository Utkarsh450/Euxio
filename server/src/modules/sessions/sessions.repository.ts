import type { Db } from '../../database/database.ts';
import { Prisma } from '../../database/generated/client.ts';
import type { Cursor } from '../../shared/cursor.ts';
import { after as isAfter, microseconds } from '../../shared/page.sql.ts';
import { userSelect } from '../users/users.repository.ts';
import { userSchema, type User } from '../users/users.schema.ts';
import { hashToken, makeToken } from './sessions.token.ts';

export const SESSION_DAYS = 30;
/** Often enough to be useful, and seldom enough that visits cost no writing. */
const SEEN_EVERY_MINUTES = 5;
const CLEAN_AT_ONCE = 100;
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;

export interface SessionRow {
  id: string;
  userAgent: string | null;
  createdAt: Date;
  lastSeenAt: Date;
  tokenHash: Uint8Array;
  /** The time of the login in microseconds. */
  time: string;
}

/** Opens a login next to the person's other ones, which all stay open. Returns the token. */
export async function openSession(db: Db, userId: string, userAgent: string | undefined) {
  const token = makeToken();
  await removeExpired(db);
  await db.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      userAgent: userAgent?.slice(0, 400) ?? null,
      expiresAt: new Date(Date.now() + SESSION_DAYS * DAY),
    },
    select: { id: true },
  });
  return token;
}

/** Every login clears away a few that ran out, of anyone. Two at once skip each other's rows. */
async function removeExpired(db: Db) {
  await db.$executeRaw`
    delete from sessions where id in (
      select id from sessions where expires_at <= now()
      order by expires_at limit ${CLEAN_AT_ONCE} for update skip locked
    )`;
}

/** The person who is logged in with this token, or null. */
export async function findSessionUser(db: Db, token: string): Promise<User | null> {
  const session = await db.session.findFirst({
    where: {
      tokenHash: hashToken(token),
      expiresAt: { gt: new Date() },
      user: { status: 'active' },
    },
    select: { user: { select: userSelect } },
  });
  return session ? userSchema.parse(session.user) : null;
}

/** Notes that this device was here. */
export async function markSeen(db: Db, token: string) {
  const now = Date.now();
  await db.session.updateMany({
    where: {
      tokenHash: hashToken(token),
      lastSeenAt: { lt: new Date(now - SEEN_EVERY_MINUTES * MINUTE) },
    },
    data: { lastSeenAt: new Date(now) },
  });
}

/** The person's open logins, the newest first, from the place where the last page ended. */
export async function listSessions(
  db: Db,
  userId: string,
  { after, limit }: { after: Cursor | undefined; limit: number },
): Promise<SessionRow[]> {
  const createdAt = Prisma.sql`created_at`;
  return db.$queryRaw<SessionRow[]>`
    select id, user_agent as "userAgent", created_at as "createdAt", last_seen_at as "lastSeenAt",
      token_hash as "tokenHash", ${microseconds(createdAt)} as time
    from sessions
    where user_id = ${userId}::uuid and expires_at > now() and ${isAfter(createdAt, after)}
    order by created_at desc, id desc
    limit ${limit}`;
}

export async function closeSession(db: Db, token: string) {
  await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}

/** Closes one login, only if it is the person's own. Returns the hashes of what was closed. */
export async function closeSessionById(db: Db, userId: string, id: string) {
  const closed = await db.$queryRaw<{ hash: Uint8Array }[]>`
    delete from sessions where id = ${id}::uuid and user_id = ${userId}::uuid
    returning token_hash as hash`;
  return closed.map(({ hash }) => hash);
}

/** Closes all logins of the person but this one. */
export async function closeOtherSessions(db: Db, userId: string, token: string) {
  const closed = await db.$queryRaw<{ hash: Uint8Array }[]>`
    delete from sessions where user_id = ${userId}::uuid and token_hash <> ${hashToken(token)}
    returning token_hash as hash`;
  return closed.map(({ hash }) => hash);
}
