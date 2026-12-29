import { afterEach, beforeEach, expect, it } from 'vitest';
import { ada, makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { webOrigin } from '../../../tests/test-env.ts';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
  test.people.set('bob', { ...ada, providerUserId: 'google-bob', email: 'bob@example.com' });
});
afterEach(async () => test.close());

const send = async (session: string | undefined, changes: unknown, origin = webOrigin) =>
  test.app.inject({
    method: 'PATCH',
    url: '/saved',
    headers: { origin },
    cookies: session ? { library_session: session } : {},
    payload: { changes },
  });
const save = (slug: string) => ({ slug, saved: true });
const remove = (slug: string) => ({ slug, saved: false });

it('keeps one list for all devices of a person, the newest first', async () => {
  const laptop = (await test.login()).session;
  const phone = (await test.login()).session;
  await send(laptop, [save('toast'), save('dock')]);
  expect((await send(phone, [])).json()).toEqual({ slugs: ['dock', 'toast'] });
  const after = await send(phone, [remove('toast'), save('huddle')]);
  expect(after.json()).toEqual({ slugs: ['huddle', 'dock'] });
  expect(after.headers['cache-control']).toBe('no-store');
  expect((await send(laptop, [])).json()).toEqual({ slugs: ['huddle', 'dock'] });
});

it('does no harm when the same changes arrive twice, or at the same moment', async () => {
  const { session } = await test.login();
  const changes = [save('toast'), save('dock'), remove('never-saved')];
  const answers = await Promise.all([1, 2, 3].map(async () => send(session, changes)));
  expect(answers.map(({ statusCode }) => statusCode)).toEqual([200, 200, 200]);
  expect((await send(session, changes)).json()).toEqual({ slugs: ['dock', 'toast'] });
});

it('never shows or changes the list of someone else', async () => {
  const adas = (await test.login()).session;
  const bobs = (await test.login('bob')).session;
  await send(adas, [save('toast')]);
  expect((await send(bobs, [remove('toast')])).json()).toEqual({ slugs: [] });
  expect((await send(adas, [])).json()).toEqual({ slugs: ['toast'] });
});

it('needs a login, and only listens to our website', async () => {
  const nobody = await send(undefined, []);
  expect(nobody.statusCode).toBe(401);
  expect(nobody.json()).toMatchObject({ error: { code: 'login_needed' } });
  const { session } = await test.login();
  expect((await send(session, [save('toast')], 'https://evil.example')).statusCode).toBe(403);
  expect((await send(session, [])).json()).toEqual({ slugs: [] });
});

it.each([
  ['a strange name', [save('../etc')]],
  ['a very long name', [save('a'.repeat(81))]],
  ['the same component twice', [save('toast'), remove('toast')]],
  ['something else', 'toast'],
  ['too many at once', Array.from({ length: 501 }, (_, index) => save(`item-${index}`))],
])('refuses %s', async (_name, changes) => {
  const { session } = await test.login();
  const response = await send(session, changes);
  expect(response.statusCode).toBe(400);
  expect(response.json()).toMatchObject({ error: { code: 'invalid_request' } });
});

it('stops at a full list and keeps what was there', async () => {
  const { session } = await test.login();
  const many = (name: string, length: number) =>
    Array.from({ length }, (_, index) => save(`${name}-${index}`));
  await send(session, many('a', 500));
  expect((await send(session, many('b', 500))).statusCode).toBe(200);
  expect((await send(session, [save('one-more')])).json()).toMatchObject({
    error: { code: 'too_many_saved' },
  });
  expect((await send(session, [])).json().slugs).toHaveLength(1000);
});

it('lets browsers send it from our website', async () => {
  const asked = await test.app.inject({
    method: 'OPTIONS',
    url: '/saved',
    headers: {
      origin: webOrigin,
      'access-control-request-method': 'PATCH',
      'access-control-request-headers': 'content-type',
    },
  });
  expect(asked.statusCode).toBe(204);
  expect(asked.headers['access-control-allow-methods']).toContain('PATCH');
});
