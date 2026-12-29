import type { Cache } from '../../cache/cache.ts';
import type { Db } from '../../database/database.ts';
import { writeCursor, type Cursor } from '../../shared/cursor.ts';
import { userSchema, type User } from '../users/users.schema.ts';
import { readDevice } from './sessions.device.ts';
import {
  closeOtherSessions,
  closeSession,
  closeSessionById,
  findSessionUser,
  listSessions,
  markSeen,
} from './sessions.repository.ts';
import { PAGE_SIZE, type DevicesPage } from './sessions.schema.ts';
import { hashToken } from './sessions.token.ts';

/** The device that is asking, and whose it is. */
export interface Asking {
  userId: string;
  token: string;
}

export interface Sessions {
  /** The person who is logged in with this token, or null. */
  find: (token: string) => Promise<User | null>;
  /** The token opens nothing from now on. */
  close: (token: string) => Promise<void>;
  /** One page of the devices a person is logged in on. */
  list: (asking: Asking, after?: Cursor) => Promise<DevicesPage>;
  /** Logs one device of the person out. Returns false when there is no such device. */
  closeOne: (userId: string, id: string) => Promise<boolean>;
  /** Logs out every device but the one that is asking. */
  closeOthers: (asking: Asking) => Promise<void>;
}

const keyFor = (hash: Uint8Array) => `session:${Buffer.from(hash).toString('hex')}`;

/** Every request asks who is there, so the answer is kept for a moment. Redis never sees the token. */
export function makeSessions(database: Db, cache: Cache): Sessions {
  const forgetAll = async (hashes: Uint8Array[]) =>
    Promise.all(hashes.map(async (hash) => cache.forget(keyFor(hash))));

  return {
    find: async (token) =>
      cache.remember(keyFor(hashToken(token)), userSchema, async () => {
        const user = await findSessionUser(database, token);
        if (user) await markSeen(database, token);
        return user;
      }),
    async close(token) {
      await closeSession(database, token);
      await cache.forget(keyFor(hashToken(token)));
    },
    async list({ userId, token }, after) {
      // One more than fits tells whether there is another page.
      const rows = await listSessions(database, userId, { after, limit: PAGE_SIZE + 1 });
      const page = rows.slice(0, PAGE_SIZE);
      const last = page.at(-1);
      const own = hashToken(token);
      return {
        devices: page.map(({ id, userAgent, createdAt, lastSeenAt, tokenHash }) => ({
          id,
          ...readDevice(userAgent),
          current: own.equals(tokenHash),
          createdAt: createdAt.toISOString(),
          lastSeenAt: lastSeenAt.toISOString(),
        })),
        next: last && rows.length > PAGE_SIZE ? writeCursor(last) : null,
      };
    },
    async closeOne(userId, id) {
      const hashes = await closeSessionById(database, userId, id);
      await forgetAll(hashes);
      return hashes.length > 0;
    },
    async closeOthers({ userId, token }) {
      await forgetAll(await closeOtherSessions(database, userId, token));
    },
  };
}
