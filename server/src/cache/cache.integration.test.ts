import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeTestApp, type TestApp } from '../../tests/test-app.ts';
import { webOrigin } from '../../tests/test-env.ts';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

const send = async (session: string | undefined, slugs: string[], saved = true) =>
  test.app.inject({
    method: 'PATCH',
    url: '/saved',
    headers: { origin: webOrigin, 'accept-encoding': 'br' },
    cookies: { library_session: session ?? '' },
    payload: { changes: slugs.map((slug) => ({ slug, saved })) },
  });
const names = (count: number) => Array.from({ length: count }, (_, index) => `item-${index}`);

it('answers repeated questions without the database', async () => {
  const { session } = await test.login();
  await test.me(session);
  await send(session, []);
  test.queries.length = 0;
  expect((await test.me(session)).json()).toMatchObject({ user: { name: 'Ada Lovelace' } });
  expect((await send(session, [])).json()).toEqual({ slugs: [] });
  expect(test.queries).toEqual([]);
});

it('shows a change at once, on every device', async () => {
  const laptop = (await test.login()).session;
  const phone = (await test.login()).session;
  expect((await send(phone, [])).json()).toEqual({ slugs: [] });
  await send(laptop, ['toast']);
  expect((await send(phone, [])).json()).toEqual({ slugs: ['toast'] });
});

it('lets nobody in after a logout, although the answer was kept', async () => {
  const { session } = await test.login();
  await test.me(session);
  await test.logout(session ?? '');
  expect((await test.me(session)).json()).toEqual({ user: null });
  expect((await send(session, [])).statusCode).toBe(401);
});

it('needs the same few queries for one change and for 500', async () => {
  const { session } = await test.login();
  await test.me(session);
  test.queries.length = 0;
  await send(session, names(1));
  const one = test.queries.length;
  test.queries.length = 0;
  await send(session, names(500));
  expect(test.queries).toHaveLength(one);
  expect(one).toBe(3);
});

it('works on when Redis goes away', async () => {
  const { session } = await test.login();
  await test.me(session);
  await test.cacheStore.close();
  expect((await test.me(session)).json()).toMatchObject({ user: { name: 'Ada Lovelace' } });
  expect((await send(session, ['toast'])).json()).toEqual({ slugs: ['toast'] });
  await test.logout(session ?? '');
  expect((await test.me(session)).json()).toEqual({ user: null });
});

it('keeps neither the token nor its name in Redis', async () => {
  const get = vi.spyOn(test.cacheStore, 'get');
  const { session } = await test.login();
  await test.me(session);
  expect(get).toHaveBeenCalled();
  expect(JSON.stringify(get.mock.calls)).not.toContain(session);
});
