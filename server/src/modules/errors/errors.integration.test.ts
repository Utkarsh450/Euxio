import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { askFor } from '../../../tests/inspirations.ts';
import { makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { webOrigin } from '../../../tests/test-env.ts';

const iphone =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

const report = async (more: object = {}, origin = webOrigin, ip = '10.0.0.1') =>
  test.app.inject({
    method: 'POST',
    url: '/errors',
    headers: { origin, 'user-agent': iphone },
    remoteAddress: ip,
    payload: { message: 'Row 1 is missing', stack: null, path: '/components/dock', ...more },
  });
const admin = async () => (await askFor(test).person('grace', 'admin')) ?? '';
const list = async (session: string, cursor = '') =>
  test.app.inject({
    url: `/errors${cursor && `?cursor=${cursor}`}`,
    cookies: { library_session: session },
  });
const remove = async (session: string, id: string) =>
  test.app.inject({
    method: 'DELETE',
    url: `/errors/${id}`,
    headers: { origin: webOrigin },
    cookies: { library_session: session },
  });

it('counts the same problem in one row, and tells us only once', async () => {
  expect((await report()).statusCode).toBe(204);
  await report({ message: 'Row 2 is missing', path: '/components/toast' });
  const { errors, next } = (await list(await admin())).json();
  expect(next).toBeNull();
  expect(errors).toHaveLength(1);
  expect(errors[0]).toMatchObject({
    source: 'website',
    message: 'Row 1 is missing',
    path: '/components/toast',
    times: 2,
  });
  expect(errors[0].device).toMatch(/Safari/);
  expect(test.notices).toEqual([
    `New problem on the website: Row 1 is missing (/components/dock)\n${webOrigin}/errors`,
  ]);
});

it('shows them to the admin only', async () => {
  await report();
  expect((await test.app.inject('/errors')).statusCode).toBe(401);
  const member = (await askFor(test).person('mia')) ?? '';
  expect((await list(member)).statusCode).toBe(403);
  const { errors } = (await list(await admin())).json();
  expect((await remove(member, errors[0].id)).statusCode).toBe(403);
});

it('forgets one that is fixed, and greets it as new when it returns', async () => {
  await report();
  const session = await admin();
  const { errors } = (await list(session)).json();
  expect((await remove(session, errors[0].id)).statusCode).toBe(204);
  expect((await remove(session, errors[0].id)).statusCode).toBe(404);
  await report();
  expect(test.notices).toHaveLength(2);
});

it('refuses other websites, odd content and too much of it', async () => {
  expect((await report({}, 'https://evil.example')).statusCode).toBe(403);
  expect((await report({ path: '/saved?token=1' })).statusCode).toBe(400);
  expect((await report({ user: 'ada' })).statusCode).toBe(400);
  expect((await report({ stack: 'x'.repeat(20_000) })).statusCode).toBe(413);
  const answers = await Promise.all(
    Array.from({ length: 12 }, async () => report({}, webOrigin, '10.0.0.9')),
  );
  expect(answers.filter(({ statusCode }) => statusCode === 429)).toHaveLength(2);
});

it('notes problems of the server itself, without who asked', async () => {
  const session = await admin();
  // A real failure: the table is gone for a moment.
  await test.database.query('alter table inspiration_likes rename to likes_away');
  const failed = await test.app.inject({
    url: '/inspirations/liked?secret=1',
    cookies: { library_session: session },
  });
  await test.database.query('alter table likes_away rename to inspiration_likes');
  expect(failed.statusCode).toBe(500);
  await vi.waitFor(() => expect(test.notices).toHaveLength(1));
  const { errors } = (await list(session)).json();
  expect(errors[0]).toMatchObject({
    source: 'server',
    message: 'relation "inspiration_likes" does not exist',
    path: 'GET /inspirations/liked',
  });
});

it('still tells us when the database is down', async () => {
  test.database.query = async () => {
    throw new Error('Connection refused');
  };
  expect((await report()).statusCode).toBe(204);
  expect(test.notices).toHaveLength(1);
});

it('gives long lists in pages, and keeps no more than 500', async () => {
  await test.database.query(
    `insert into error_reports (fingerprint, source, message, path, last_seen_at)
     select sha256(number::text::bytea), 'website', 'Problem ' || number, '/', now() - number * interval '1 minute'
     from generate_series(1, 510) as number`,
  );
  await report();
  const { rows } = await test.database.query('select count(*)::int as count from error_reports');
  expect(rows[0]).toEqual({ count: 500 });
  const session = await admin();
  const first = (await list(session)).json();
  const second = (await list(session, first.next)).json();
  expect([first.errors.length, second.errors.length]).toEqual([20, 20]);
  const names = [...first.errors, ...second.errors].map(({ id }: { id: string }) => id);
  expect(new Set(names).size).toBe(40);
});
