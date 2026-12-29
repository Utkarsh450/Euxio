import { readEnv } from '../src/config/env.ts';

/** Always a database of its own: the tests empty it. */
export const testDatabaseUrl =
  process.env['TEST_DATABASE_URL'] ?? 'postgresql://localhost:5432/component_library_test';

if (!new URL(testDatabaseUrl).pathname.endsWith('_test')) {
  throw new Error('The name of the test database must end with _test');
}

export const webOrigin = 'http://localhost:5180';

export const testEnv = readEnv({
  NODE_ENV: 'test',
  WEB_ORIGINS: webOrigin,
  DATABASE_URL: testDatabaseUrl,
  GOOGLE_CLIENT_ID: 'test-client',
  GOOGLE_CLIENT_SECRET: 'test-only',
  GOOGLE_REDIRECT_URI: 'http://localhost:4100/auth/google/callback',
  COOKIE_SECRET: 'only-for-tests-only-for-tests-only-for-tests',
});
