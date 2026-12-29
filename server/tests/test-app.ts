import { vi } from 'vitest';
import { createLogger } from 'winston';
import { buildApp } from '../src/app.ts';
import { connect } from '../src/database/database.ts';
import type { GoogleClient } from '../src/modules/auth/google.client.ts';
import { countTogether } from '../src/limits/hits.ts';
import type { Profile } from '../src/modules/users/users.repository.ts';
import { makeTestCache } from './test-cache.ts';
import { emptyDatabase } from './empty-database.ts';
import { testDatabaseUrl, testEnv, webOrigin } from './test-env.ts';

export const ada: Profile = {
  provider: 'google',
  providerUserId: 'google-ada',
  email: 'Ada@example.com',
  name: 'Ada Lovelace',
  avatarUrl: 'https://example.com/ada.png',
};

/** The whole server with a real database. Only Google is pretended: the code decides who comes back. */
export async function makeTestApp(
  env = testEnv,
  redis?: Awaited<ReturnType<typeof makeTestCache>>,
) {
  const people = new Map<string, Profile>([['ada', ada]]);
  const google: GoogleClient = {
    start: async ({ state }) => ({
      url: `https://accounts.google.com/o/oauth2/v2/auth?state=${state}`,
      verifier: 'verifier',
    }),
    finish: async ({ code, verifier }) => {
      const person = people.get(code);
      if (!person || verifier !== 'verifier') throw new Error('Google refused the code');
      return person;
    },
  };
  /** Every query since the test last emptied this list, without the frame of a transaction. */
  const queries: string[] = [];
  const database = connect(testDatabaseUrl, {
    onIdleError: () => {},
    onQuery: (query) => {
      if (!/^(BEGIN|COMMIT|ROLLBACK)/i.test(query)) queries.push(query);
    },
  });
  await emptyDatabase();
  const logger = createLogger({ silent: true });
  const { store: cacheStore, cache } = redis ?? (await makeTestCache());
  const counter = countTogether(cacheStore, () => {});
  /** What we were told about new problems. */
  const notices: string[] = [];
  const notify = async (text: string) => void notices.push(text);
  const app = await buildApp({
    env,
    database,
    cache,
    cacheStore,
    counter,
    google,
    logger,
    notify,
  });

  /** Goes to Google and comes back, like a browser. */
  async function login(
    code = 'ada',
    returnTo = '/saved',
    { userAgent, session: old }: { userAgent?: string; session?: string | undefined } = {},
  ) {
    const start = await app.inject({ url: '/auth/google', query: { returnTo } });
    const state = new URL(start.headers.location ?? '').searchParams.get('state') ?? '';
    const pending = start.cookies[0];
    if (!pending) throw new Error('No login cookie');
    const back = await app.inject({
      url: '/auth/google/callback',
      query: { code, state },
      headers: userAgent ? { 'user-agent': userAgent } : {},
      cookies: { [pending.name]: pending.value, ...(old ? { library_session: old } : {}) },
    });
    const session = back.cookies.find(({ name }) => name === 'library_session')?.value;
    return { start, back, session, pending, state };
  }

  const me = async (session: string | undefined) => {
    const cookies = session ? { library_session: session } : {};
    return app.inject({ url: '/auth/me', cookies });
  };

  const logout = async (session: string, origin = webOrigin) =>
    app.inject({
      method: 'POST',
      url: '/auth/logout',
      headers: { origin },
      cookies: { library_session: session },
    });

  return {
    app,
    database,
    /** From now on every query fails, as if the database were gone. */
    loseDatabase(message: string) {
      vi.spyOn(database, '$queryRaw').mockRejectedValue(new Error(message));
    },
    queries,
    cacheStore,
    notices,
    people,
    login,
    me,
    logout,
    async close() {
      await app.close();
      // One that was handed in may still serve another server.
      if (!redis && cacheStore.isReady()) await cacheStore.close();
      await database.$disconnect();
    },
  };
}

export type TestApp = Awaited<ReturnType<typeof makeTestApp>>;
