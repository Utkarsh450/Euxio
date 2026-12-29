import type { Db } from '../../database/database.ts';
import { Prisma } from '../../database/generated/client.ts';
import { userSchema, type User } from './users.schema.ts';

/** What a login provider tells us about a person. */
export interface Profile {
  provider: 'google';
  providerUserId: string;
  email: string;
  name: string;
  avatarUrl: string | null;
}

/** The parts of a person that the server works with. */
export const userSelect = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
  role: true,
  status: true,
} satisfies Prisma.UserSelect;

/** The same, for queries that Prisma can't write itself. */
const columns = Prisma.sql`users.id, users.name, users.email, users.avatar_url as "avatarUrl", users.role, users.status`;

/**
 * Holds on to the person until the login is saved. Every login takes the person first and their
 * identity second, so two at once wait for each other instead of blocking each other.
 */
export async function findByIdentity(
  db: Db,
  { provider, providerUserId }: Profile,
): Promise<User | null> {
  const [found] = await db.$queryRaw<unknown[]>`
    select ${columns} from users
    join user_identities on user_identities.user_id = users.id
    where provider = ${provider} and provider_user_id = ${providerUserId}
    for update of users`;
  return found ? userSchema.parse(found) : null;
}

/** Adds the person, or finds the one who already has this email. Safe when two logins arrive at once. */
export async function findOrAddByEmail(db: Db, { email, name, avatarUrl }: Profile): Promise<User> {
  const [found] = await db.$queryRaw<unknown[]>`
    insert into users (email, name, avatar_url, email_verified_at)
    values (${email}, ${name}, ${avatarUrl}, now())
    on conflict (lower(email)) do update set email_verified_at = coalesce(users.email_verified_at, now())
    returning ${columns}`;
  return userSchema.parse(found);
}

/** Remembers this way to log in. Returns false when the person already uses another account of it. */
export async function saveIdentity(db: Db, userId: string, profile: Profile): Promise<boolean> {
  const saved = await db.$executeRaw`
    insert into user_identities (user_id, provider, provider_user_id, email)
    values (${userId}::uuid, ${profile.provider}, ${profile.providerUserId}, ${profile.email})
    on conflict (provider, provider_user_id) do update set email = excluded.email, last_used_at = now()
    where user_identities.user_id = excluded.user_id`;
  return saved === 1;
}

/** Takes over a new name or picture. */
export async function recordLogin(db: Db, id: string, { name, avatarUrl }: Profile): Promise<User> {
  const data = { name, avatarUrl, lastLoginAt: new Date() };
  return userSchema.parse(await db.user.update({ where: { id }, data, select: userSelect }));
}

/** Makes someone an admin who has logged in before. Returns false when there is nobody. */
export async function makeAdmin(db: Db, email: string): Promise<boolean> {
  const { count } = await db.user.updateMany({
    where: { email: { equals: email, mode: 'insensitive' } },
    data: { role: 'admin' },
  });
  return count > 0;
}
