import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeTestApp, type TestApp } from '../../tests/test-app.ts';
import { webOrigin } from '../../tests/test-env.ts';
import type { Queryable } from '../database/database.ts';

let test: TestApp;
let queries: string[];
beforeEach(async () => {
  test = await makeTestApp();
  queries = [];
  const { query, transaction } = test.database;
  // Counts every query, also those inside a transaction.
  const counted = (run: Queryable['query']) =>
    new Proxy(run, {
      apply(target, self, args: unknown[]) {
        queries.push(String(args[0]));
        return Reflect.apply(target, self, args) as unknown;
      },
    });
  test.database.query = counted(query);
  test.database.transaction = async (work) =>
    transaction(async (client) => work({ query: counted(client.query.bind(client)) }));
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
  queries = [];
  expect((await test.me(session)).json()).toMatchObject({ user: { name: 'Ada Lovelace' } });
  expect((await send(session, [])).json()).toEqual({ slugs: [] });
  expect(queries).toEqual([]);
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
  queries = [];
  await send(session, names(1));
  const one = queries.length;
  queries = [];
  await send(session, names(500));
  expect(queries).toHaveLength(one);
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
