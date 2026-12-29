/* Runs the real server for the browser tests. "Google" sends everyone straight back as Ada, or as the person a test asks for. */
import { buildApp } from '../src/app.ts';
import { connect } from '../src/database/database.ts';
import { countInMemory } from '../src/limits/hits.ts';
import { makeLogger } from '../src/shared/logger.ts';
import setup from './database.setup.ts';
import { emptyDatabase } from './empty-database.ts';
import { sql } from './sql.ts';
import { ada } from './test-app.ts';
import { makeTestCache } from './test-cache.ts';
import { testDatabaseUrl, testEnv } from './test-env.ts';

const port = 4110;
const webOrigin = 'http://localhost:4173';

await setup();
const database = connect(testDatabaseUrl, { onIdleError: () => {} });
await emptyDatabase();
// One person who may decide about requests.
await sql(`insert into users (email, name, role) values ('admin@example.com', 'admin', 'admin')`);
const { store: cacheStore, cache } = await makeTestCache();
const app = await buildApp({
  env: { ...testEnv, webOrigin, webOrigins: [webOrigin] },
  database,
  cache,
  cacheStore,
  counter: countInMemory(),
  notify: async () => {},
  logger: makeLogger({ level: 'error', json: false }),
  google: {
    start: async ({ state }) => ({
      url: `http://localhost:${port}/auth/google/callback?code=ada&state=${state}`,
      verifier: 'verifier',
    }),
    finish: async ({ code }) =>
      code === 'ada'
        ? { ...ada, avatarUrl: null }
        : {
            provider: 'google',
            providerUserId: `google-${code}`,
            email: `${code}@example.com`,
            name: code,
            avatarUrl: null,
          },
  },
});
await app.listen({ host: 'localhost', port });
