import type { Queryable } from '../../database/database.ts';
import { userSchema, type User } from './users.schema.ts';

/** What a login provider tells us about a person. */
export interface Profile {
  provider: 'google';
  providerUserId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

/** For `select` and `returning`, on a table called `users`. */
export const userColumns =
  'users.id, users.name, users.email, users.avatar_url as "avatarUrl", users.role, users.status';

const one = (rows: unknown[]): User | null => (rows[0] ? userSchema.parse(rows[0]) : null);

/**
 * Holds on to the person until the login is saved. Every login takes the person first and their
 * identity second, so two at once wait for each other instead of blocking each other.
 */
export async function findByIdentity(db: Queryable, { provider, providerUserId }: Profile) {
  const { rows } = await db.query(
    `select ${userColumns} from users
     join user_identities on user_identities.user_id = users.id
     where provider = $1 and provider_user_id = $2
     for update of users`,
    [provider, providerUserId],
  );
  return one(rows);
}

/** Adds the person, or finds the one who already has this email. Safe when two logins arrive at once. */
export async function findOrAddByEmail(db: Queryable, { email, name, avatarUrl }: Profile) {
  const { rows } = await db.query(
    `insert into users (email, name, avatar_url, email_verified_at) values ($1, $2, $3, now())
     on conflict (lower(email)) do update set email_verified_at = coalesce(users.email_verified_at, now())
     returning ${userColumns}`,
    [email, name, avatarUrl],
  );
  return userSchema.parse(rows[0]);
}

/** Remembers this way to log in. Returns false when the person already uses another account of it. */
export async function saveIdentity(db: Queryable, userId: string, profile: Profile) {
  const { rowCount } = await db.query(
    `insert into user_identities (user_id, provider, provider_user_id, email) values ($1, $2, $3, $4)
     on conflict (provider, provider_user_id) do update set email = excluded.email, last_used_at = now()
     where user_identities.user_id = excluded.user_id`,
    [userId, profile.provider, profile.providerUserId, profile.email],
  );
  return rowCount === 1;
}

/** Takes over a new name or picture. */
export async function recordLogin(db: Queryable, userId: string, { name, avatarUrl }: Profile) {
  const { rows } = await db.query(
    `update users set name = $2, avatar_url = $3, last_login_at = now() where id = $1
     returning ${userColumns}`,
    [userId, name, avatarUrl],
  );
  return userSchema.parse(rows[0]);
}
