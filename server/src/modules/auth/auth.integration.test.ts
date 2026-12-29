import { afterEach, beforeEach, expect, it } from 'vitest';
import { ada, makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { webOrigin } from '../../../tests/test-env.ts';
import { findOrAddByEmail, saveIdentity } from '../users/users.repository.ts';
import { signIn } from '../users/users.service.ts';

let test: TestApp;
let finished: Promise<unknown>;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

const count = async (table: 'users' | 'sessions' | 'user_identities') => {
  const { rows } = await test.database.query<{ count: number }>(
    `select count(*)::int as count from ${table}`,
  );
  return rows[0]?.count;
};

it('logs a new person in, remembers them and brings them back to their page', async () => {
  const { start, back, session } = await test.login();
  expect(start.statusCode).toBe(302);
  expect(start.headers.location).toMatch(/^https:\/\/accounts\.google\.com\//);
  expect(back.headers.location).toBe(`${webOrigin}/saved?login=done`);
  expect(back.headers['cache-control']).toBe('no-store');
  expect(back.cookies.find(({ name }) => name === 'library_session')).toMatchObject({
    httpOnly: true,
    sameSite: 'Lax',
    path: '/',
  });
  const response = await test.me(session);
  expect(response.json()).toEqual({
    user: {
      id: expect.any(String),
      name: ada.name,
      email: ada.email,
      avatarUrl: ada.avatarUrl,
      role: 'member',
    },
  });
});

it('keeps only a hash of the token', async () => {
  const { session } = await test.login();
  const { rows } = await test.database.query('select * from sessions');
  expect(session).toHaveLength(43);
  expect(JSON.stringify(rows)).not.toContain(session);
});

it('finds the same person again, also with a new email and name', async () => {
  await test.login();
  test.people.set('ada', { ...ada, email: 'new@example.com', name: 'Ada King' });
  const { session } = await test.login();
  expect((await test.me(session)).json()).toMatchObject({ user: { name: 'Ada King' } });
  expect(await count('users')).toBe(1);
  expect(await count('sessions')).toBe(2);
});

it('makes one person out of two logins at the same moment', async () => {
  const logins = await Promise.all([test.login(), test.login(), test.login()]);
  for (const { back } of logins) expect(back.headers.location).toContain('login=done');
  expect(await count('users')).toBe(1);
  expect(await count('user_identities')).toBe(1);
});

it('lets two logins of a known person finish, however they overlap', async () => {
  await test.login();
  await test.database.transaction(async (client) => {
    const user = await findOrAddByEmail(client, ada);
    const other = test.database.transaction(async (second) => signIn(second, ada));
    // The other login is now waiting for this person.
    await expect
      .poll(async () => {
        const { rows } = await test.database.query(
          "select 1 from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'",
        );
        return rows.length;
      })
      .toBe(1);
    expect(await saveIdentity(client, user.id, ada)).toBe(true);
    // Not awaited here: it can only finish after this one.
    finished = other;
  });
  expect(await finished).toMatchObject({ name: 'Ada Lovelace' });
});

it('does not open an account for another Google account with the same email', async () => {
  await test.login();
  test.people.set('other', { ...ada, providerUserId: 'someone-else', email: 'ADA@example.com' });
  const { back, session } = await test.login('other');
  expect(back.headers.location).toContain('login=failed');
  expect(session).toBeUndefined();
});

it('lets the website open the login in a window, and keeps the other protection', async () => {
  const { start, back } = await test.login();
  for (const { headers } of [start, back]) {
    expect(headers).not.toHaveProperty('cross-origin-opener-policy');
    expect(headers).toHaveProperty('content-security-policy');
    expect(headers).toMatchObject({ 'x-content-type-options': 'nosniff' });
  }
});

it('refuses an answer that was not asked for, or that is used twice', async () => {
  const { pending, state } = await test.login();
  const callback = async (query: Record<string, string>, cookies: Record<string, string>) =>
    (await test.app.inject({ url: '/auth/google/callback', query, cookies })).headers.location;
  const cookie = { [pending.name]: pending.value };
  expect(await callback({ code: 'ada', state: 'wrong' }, cookie)).toContain('login=failed');
  expect(await callback({ code: 'ada', state }, {})).toContain('login=failed');
  expect(await callback({ code: 'ada', state }, { [pending.name]: 'forged.value' })).toContain(
    'login=failed',
  );
  expect(await count('sessions')).toBe(1);
});

it('brings people back when they cancel, or when Google refuses', async () => {
  const { pending } = await test.login();
  const cancelled = await test.app.inject({
    url: '/auth/google/callback',
    query: { error: 'access_denied' },
    cookies: { [pending.name]: pending.value },
  });
  expect(cancelled.headers.location).toBe(`${webOrigin}/saved?login=cancelled`);
  const { back } = await test.login('nobody');
  expect(back.headers.location).toBe(`${webOrigin}/saved?login=failed`);
});

it('never sends people to another website', async () => {
  const { back } = await test.login('ada', '//evil.example/saved');
  expect(back.headers.location).toBe(`${webOrigin}/?login=done`);
});

it('logs out for good, and only when the website asks', async () => {
  const { session = '' } = await test.login();
  const foreign = await test.logout(session, 'https://evil.example');
  expect(foreign.statusCode).toBe(403);
  expect((await test.me(session)).json()).not.toEqual({ user: null });
  expect((await test.logout(session)).statusCode).toBe(204);
  expect((await test.me(session)).json()).toEqual({ user: null });
  expect(await count('sessions')).toBe(0);
});

it('ends sessions that ran out, and those of suspended people', async () => {
  const { session } = await test.login();
  await test.database.query(
    "update sessions set created_at = now() - interval '31 days', expires_at = now() - interval '1 day'",
  );
  expect((await test.me(session)).json()).toEqual({ user: null });
  const second = await test.login();
  expect(await count('sessions')).toBe(1);
  await test.database.query("update users set status = 'suspended'");
  expect((await test.me(second.session)).json()).toEqual({ user: null });
  expect((await test.login()).back.headers.location).toContain('login=suspended');
});

const headersFor = async (origin: string) =>
  (await test.app.inject({ url: '/auth/me', headers: { origin } })).headers;

it('answers only our own website with the cookie allowed', async () => {
  expect(await headersFor(webOrigin)).toMatchObject({
    'access-control-allow-origin': webOrigin,
    'access-control-allow-credentials': 'true',
  });
  expect(await headersFor('https://evil.example')).not.toHaveProperty(
    'access-control-allow-origin',
  );
});

it('checks what it gets, and slows down people who try too often', async () => {
  const long = await test.app.inject({
    url: '/auth/google',
    query: { returnTo: `/${'a'.repeat(600)}` },
  });
  expect(long.statusCode).toBe(400);
  expect(long.json()).toMatchObject({ error: { code: 'invalid_request' } });
  const tries = await Promise.all(
    Array.from({ length: 25 }, async () => test.app.inject('/auth/google')),
  );
  const refused = tries.filter(({ statusCode }) => statusCode === 429);
  expect(refused.length).toBeGreaterThan(0);
  expect(refused[0]?.json()).toMatchObject({ error: { code: 'too_many_requests' } });
});
