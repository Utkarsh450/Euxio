import { afterEach, beforeEach, expect, it } from 'vitest';
import { makeTestApp, type TestApp } from '../../tests/test-app.ts';
import { webOrigin } from '../../tests/test-env.ts';
import { toFetchHandler } from './fetch-handler.ts';

const HOST = 'https://function.example.com';
let test: TestApp;
let ask: (path: string, init?: RequestInit) => Promise<Response>;
beforeEach(async () => {
  test = await makeTestApp();
  const handler = toFetchHandler(test.app);
  ask = async (path, init) => handler(new Request(`${HOST}${path}`, init));
});
afterEach(async () => test.close());

it('answers like the server itself, with its headers', async () => {
  const response = await ask('/health/ready');
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'ok', database: true });
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect((await ask('/nowhere')).status).toBe(404);
});

it('carries a whole login: addresses, several cookies and a body', async () => {
  const start = await ask('/auth/google?returnTo=%2Fsaved');
  expect(start.status).toBe(302);
  const state = new URL(start.headers.get('location') ?? '').searchParams.get('state') ?? '';
  const pending = start.headers.getSetCookie()[0]?.split(';')[0] ?? '';
  const back = await ask(`/auth/google/callback?code=ada&state=${state}`, {
    headers: { cookie: pending },
  });
  expect(back.headers.get('location')).toContain('login=done');
  // One takes the old cookie away, the other one is the login.
  const cookies = back.headers.getSetCookie();
  expect(cookies).toHaveLength(2);
  const session = cookies.find((one) => one.startsWith('library_session='))?.split(';')[0] ?? '';

  const save = async (origin: string) =>
    ask('/saved', {
      method: 'PATCH',
      headers: { cookie: session, origin, 'content-type': 'application/json' },
      body: JSON.stringify({ changes: [{ slug: 'dock', saved: true }] }),
    });
  expect(await (await save(webOrigin)).json()).toEqual({ slugs: ['dock'] });
  expect((await save('https://evil.example.com')).status).toBe(403);
});

it('gives no body to an answer that has none', async () => {
  const response = await ask('/auth/logout', { method: 'POST', headers: { origin: webOrigin } });
  expect(response.status).toBe(204);
  expect(response.body).toBeNull();
});
