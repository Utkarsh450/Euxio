import { afterEach, beforeEach, expect, it } from 'vitest';
import { ada, makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { webOrigin } from '../../../tests/test-env.ts';
import { devicesResponse, PAGE_SIZE } from './sessions.schema.ts';

const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/143.0 Safari/537.36';
const phone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) Version/26.0 Safari/604.1';
const windows = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36 Edg/143.0';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

/** Logs in on a new device and returns its cookie. */
async function device(userAgent: string, person = 'ada', oldCookie?: string) {
  const { session } = await test.login(person, '/', { userAgent, session: oldCookie });
  if (!session) throw new Error('Not logged in');
  return session;
}

const ask = async (session: string | undefined, url: string, method: 'GET' | 'DELETE' = 'GET') =>
  test.app.inject({
    method,
    url,
    headers: { origin: webOrigin },
    cookies: session ? { library_session: session } : {},
  });

const list = async (session: string, cursor?: string) =>
  devicesResponse.parse(
    (await ask(session, cursor ? `/sessions?cursor=${cursor}` : '/sessions')).json(),
  );

const isIn = async (session: string) => {
  const { user } = (await test.me(session)).json<{ user: unknown }>();
  return user !== null;
};

it('keeps three devices of one person logged in at the same time', async () => {
  const cookies = [await device(mac), await device(phone), await device(windows)];
  expect(await Promise.all(cookies.map(isIn))).toEqual([true, true, true]);
  const { devices, next } = await list(cookies[1] ?? '');
  expect(next).toBeNull();
  expect(devices).toMatchObject([
    { browser: 'Edge', system: 'Windows', kind: 'computer', current: false },
    { browser: 'Safari', system: 'iPhone', kind: 'phone', current: true },
    { browser: 'Chrome', system: 'Mac', kind: 'computer', current: false },
  ]);
});

it('logs out one device at once and leaves the others alone', async () => {
  const [laptop, mobile, work] = [await device(mac), await device(phone), await device(windows)];
  // Everyone was here, so Redis knows them all.
  await Promise.all([laptop, mobile, work].map(isIn));
  const target = (await list(laptop)).devices.find(({ system }) => system === 'iPhone');
  expect((await ask(laptop, `/sessions/${target?.id}`, 'DELETE')).statusCode).toBe(204);
  expect(await Promise.all([laptop, mobile, work].map(isIn))).toEqual([true, false, true]);
  expect((await ask(laptop, `/sessions/${target?.id}`, 'DELETE')).statusCode).toBe(404);
  // Logging out in the usual way also ends only that device.
  await test.logout(work);
  expect(await isIn(laptop)).toBe(true);
});

it('logs out all other devices, but nobody else', async () => {
  test.people.set('bob', { ...ada, providerUserId: 'google-bob', email: 'bob@example.com' });
  const [laptop, mobile, bob] = [await device(mac), await device(phone), await device(mac, 'bob')];
  await Promise.all([laptop, mobile, bob].map(isIn));
  expect((await ask(laptop, '/sessions/others', 'DELETE')).statusCode).toBe(204);
  expect(await Promise.all([laptop, mobile, bob].map(isIn))).toEqual([true, false, true]);
});

it('never shows or closes the device of someone else', async () => {
  test.people.set('bob', { ...ada, providerUserId: 'google-bob', email: 'bob@example.com' });
  const [mine, bob] = [await device(mac), await device(phone, 'bob')];
  const target = (await list(bob)).devices[0];
  expect((await list(mine)).devices).toHaveLength(1);
  expect((await ask(mine, `/sessions/${target?.id}`, 'DELETE')).statusCode).toBe(404);
  expect(await isIn(bob)).toBe(true);
});

it('shows a browser that logs in again only once', async () => {
  const first = await device(mac);
  const second = await device(mac, 'ada', first);
  expect((await list(second)).devices).toHaveLength(1);
  expect(await isIn(first)).toBe(false);
});

it('gives every device exactly once, page by page, also when one goes in between', async () => {
  const cookie = await device(mac);
  const { rows } = await test.database.query<{ id: string }>(
    // Several at the very same moment, and others only a microsecond apart.
    `insert into sessions (user_id, token_hash, expires_at, created_at)
     select users.id, sha256(number::text::bytea), now() + interval '1 day',
       now() - (number / 4) * interval '1 microsecond' - interval '1 hour'
     from users, generate_series(1, 24) number returning sessions.id`,
  );
  const first = await list(cookie);
  expect(first.devices).toHaveLength(PAGE_SIZE);
  // The place of the cursor itself disappears.
  await ask(cookie, `/sessions/${first.devices.at(-1)?.id}`, 'DELETE');
  const second = await list(cookie, first.next ?? '');
  const third = await list(cookie, second.next ?? '');
  expect(third.next).toBeNull();
  const seen = [first, second, third].flatMap(({ devices }) => devices.map(({ id }) => id));
  expect(seen).toHaveLength(25);
  expect(new Set(seen).size).toBe(25);
  expect(rows.every(({ id }) => seen.includes(id))).toBe(true);
});

it('notes when a device was last here, without writing on every visit', async () => {
  const cookie = await device(mac);
  const seenAt = async () =>
    (await test.database.query<{ at: Date }>('select last_seen_at as at from sessions')).rows[0]
      ?.at;
  const before = await seenAt();
  await isIn(cookie);
  expect(await seenAt()).toEqual(before);
  const other = await device(phone);
  await test.database.query("update sessions set last_seen_at = now() - interval '2 days'");
  await isIn(other);
  const { rows } = await test.database.query(
    "select 1 from sessions where last_seen_at > now() - interval '1 minute'",
  );
  expect(rows).toHaveLength(1);
});

it('clears away logins that ran out, of anyone', async () => {
  test.people.set('bob', { ...ada, providerUserId: 'google-bob', email: 'bob@example.com' });
  await device(phone, 'bob');
  await test.database.query(
    "update sessions set created_at = now() - interval '31 days', expires_at = now() - interval '1 day'",
  );
  await device(mac);
  expect((await test.database.query('select 1 from sessions')).rowCount).toBe(1);
});

it('finds a late page of thousands through the index, without sorting', async () => {
  const cookie = await device(mac);
  await test.database.query(
    `insert into sessions (user_id, token_hash, expires_at, created_at)
     select users.id, sha256(number::text::bytea), now() + interval '1 day', now() - number * interval '1 minute'
     from users, generate_series(1, 5000) number`,
  );
  await test.database.query('analyze sessions');
  const { rows } = await test.database.query<{ 'QUERY PLAN': string }>(
    `explain (analyze, costs off) select id from sessions
     where user_id = (select id from users) and expires_at > now()
       and (created_at, id) < (now() - interval '3000 minutes', gen_random_uuid())
     order by created_at desc, id desc limit 11`,
  );
  const plan = rows.map((row) => row['QUERY PLAN']).join('\n');
  expect(plan).toContain('sessions_user_newest_idx');
  expect(plan).not.toContain('Sort');
  expect((await list(cookie)).devices).toHaveLength(PAGE_SIZE);
});

it('refuses visitors, other websites and wrong input', async () => {
  const cookie = await device(mac);
  expect((await ask(undefined, '/sessions')).statusCode).toBe(401);
  expect((await ask(undefined, '/sessions/others', 'DELETE')).statusCode).toBe(401);
  expect((await ask(cookie, '/sessions?cursor=wrong')).statusCode).toBe(400);
  expect((await ask(cookie, '/sessions/1', 'DELETE')).statusCode).toBe(400);
  const foreign = await test.app.inject({
    method: 'DELETE',
    url: '/sessions/others',
    headers: { origin: 'https://evil.example' },
    cookies: { library_session: cookie },
  });
  expect(foreign.statusCode).toBe(403);
});
