import { afterEach, beforeEach, expect, it } from 'vitest';
import { askFor, design } from '../../../tests/inspirations.ts';
import { webp } from '../../../tests/pictures.ts';
import { makeTestApp, type TestApp } from '../../../tests/test-app.ts';

let test: TestApp;
let to: ReturnType<typeof askFor>;
let ada: string | undefined;
let admin: string | undefined;
beforeEach(async () => {
  test = await makeTestApp();
  to = askFor(test);
  ada = await to.person('ada');
  admin = await to.person('grace', 'admin');
});
afterEach(async () => test.close());

const waiting = async () =>
  (await to.ask('GET', '/waiting', admin)).json<{ requests: { slug: string }[] }>().requests;

it('takes a request, lets an admin approve it, and then shows it to everyone', async () => {
  expect((await to.ask('POST', '/requests', ada, design())).statusCode).toBe(204);
  expect((await to.ask('GET', '/requests', ada)).json().requests).toMatchObject([
    { title: 'Glass clock', status: 'pending', reason: null },
  ]);
  expect((await to.ask('GET', '')).json().designs).toEqual([]);

  const [first] = await waiting();
  expect(first).toMatchObject({
    title: 'Glass clock',
    by: 'Ada Studio',
    url: 'https://ada.design/clock',
  });
  const decision = { decision: 'approve' };
  expect((await to.ask('PATCH', `/${first?.slug}`, admin, decision)).statusCode).toBe(204);
  expect((await to.ask('GET', '')).json().designs).toMatchObject([
    {
      title: 'Glass clock',
      by: 'Ada Studio',
      byUrl: 'https://social.design/@ada',
      likes: 0,
      views: 0,
    },
  ]);
  expect(await waiting()).toEqual([]);
  // Two admins at once: the second one is told.
  expect((await to.ask('PATCH', `/${first?.slug}`, admin, decision)).statusCode).toBe(404);
});

it('says why it was declined, forgets the picture, and lets people try again', async () => {
  await to.ask('POST', '/requests', ada, design());
  const [first] = await waiting();
  const decision = { decision: 'decline', reason: 'The picture is too small' };
  await to.ask('PATCH', `/${first?.slug}`, admin, decision);
  expect((await to.ask('GET', '/requests', ada)).json().requests).toMatchObject([
    { status: 'declined', reason: 'The picture is too small' },
  ]);
  expect((await test.database.query('select 1 from inspiration_pictures')).rowCount).toBe(0);
  expect((await to.ask('POST', '/requests', ada, design())).statusCode).toBe(204);
});

it('can take down a design that was approved', async () => {
  const slug = await to.publish(ada, admin, {});
  await to.ask('PATCH', `/${slug}`, admin, { decision: 'decline', reason: 'Not theirs' });
  expect((await to.ask('GET', '')).json().designs).toEqual([]);
  expect((await to.ask('GET', `/${slug}/picture`)).statusCode).toBe(404);
  // Our own picks are not requests.
  expect((await to.ask('PATCH', '/cue', admin, decisionOf('x'))).statusCode).toBe(404);
});
const decisionOf = (reason: string) => ({ decision: 'decline', reason });

it('shows a waiting picture only to who asked and who decides', async () => {
  await to.ask('POST', '/requests', ada, design());
  const path = `/${(await waiting())[0]?.slug}/picture`;
  const bob = await to.person('bob');
  const statuses = await Promise.all(
    [ada, admin, bob, undefined].map(async (who) => (await to.ask('GET', path, who)).statusCode),
  );
  expect(statuses).toEqual([200, 200, 404, 404]);
  expect((await to.ask('GET', path, ada)).headers['cache-control']).toBe('private, no-store');

  await to.ask('PATCH', path.replace('/picture', ''), admin, { decision: 'approve' });
  const shown = await to.ask('GET', path);
  expect(shown.rawPayload).toEqual(webp());
  expect(shown.headers).toMatchObject({
    'content-type': 'image/webp',
    'cache-control': 'public, max-age=86400',
    'cross-origin-resource-policy': 'same-site',
    'x-content-type-options': 'nosniff',
  });
});

it('lets only admins decide', async () => {
  await to.ask('POST', '/requests', ada, design());
  const [first] = await waiting();
  const decision = { decision: 'approve' };
  for (const [who, status] of [
    [ada, 403],
    [undefined, 401],
  ] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one person after another
    expect((await to.ask('GET', '/waiting', who)).statusCode).toBe(status);
    // oxlint-disable-next-line no-await-in-loop
    expect((await to.ask('PATCH', `/${first?.slug}`, who, decision)).statusCode).toBe(status);
  }
  expect(await waiting()).toHaveLength(1);
});

it('takes the same design only once, also when it is one of our picks', async () => {
  const bob = await to.person('bob');
  await to.ask('POST', '/requests', ada, design());
  for (const url of ['https://ADA.design/clock/#top', 'https://horizonx.so/']) {
    // oxlint-disable-next-line no-await-in-loop -- one after another
    const again = await to.ask('POST', '/requests', bob, design({ url }));
    expect(again.statusCode).toBe(409);
    expect(again.json()).toMatchObject({ error: { code: 'already_here' } });
  }
  expect((await test.database.query('select 1 from inspiration_pictures')).rowCount).toBe(1);
});

it('lets three wait, also when more arrive at the same moment', async () => {
  const sent = await Promise.all(
    [1, 2, 3, 4, 5].map(async (at) =>
      to.ask('POST', '/requests', ada, design({ url: `https://ada.design/${at}` })),
    ),
  );
  const statuses = sent.map(({ statusCode }) => statusCode);
  expect(statuses.filter((status) => status === 204)).toHaveLength(3);
  expect(statuses.filter((status) => status === 409)).toHaveLength(2);
});

it.each([
  ['no login', undefined, design(), 401],
  ['an unsafe address', 'ada', design({ url: 'http://ada.design' }), 400],
  ['a short idea', 'ada', design({ idea: 'Nice' }), 400],
  ['a long title', 'ada', design({ title: 'a'.repeat(61) }), 400],
  ['no permission to show it', 'ada', design({ mayShow: false }), 400],
  ['nobody to credit', 'ada', design({ maker: ' ' }), 400],
  ['an unsafe profile', 'ada', design({ makerUrl: 'javascript:alert(1)' }), 400],
  ['no picture', 'ada', design({ picture: undefined }), 400],
  [
    'a page dressed up as a picture',
    'ada',
    design({
      picture: { type: 'image/webp', data: Buffer.alloc(300, '<script>').toString('base64') },
    }),
    400,
  ],
  [
    'an SVG',
    'ada',
    design({ picture: { type: 'image/svg+xml', data: webp().toString('base64') } }),
    400,
  ],
  [
    'a huge picture',
    'ada',
    design({ picture: { type: 'image/webp', data: webp(500_000).toString('base64') } }),
    413,
  ],
])('refuses %s', async (_name, who, payload, status) => {
  const answer = await to.ask('POST', '/requests', who && ada, payload);
  expect(answer.statusCode).toBe(status);
  expect(await waiting()).toEqual([]);
});

it('takes the largest picture that is allowed', async () => {
  const picture = { type: 'image/webp', data: webp(400_000).toString('base64') };
  expect((await to.ask('POST', '/requests', ada, design({ picture }))).statusCode).toBe(204);
});

it('needs no profile', async () => {
  expect((await to.ask('POST', '/requests', ada, design({ makerUrl: null }))).statusCode).toBe(204);
  const { requests } = (await to.ask('GET', '/waiting', admin)).json<{ requests: unknown[] }>();
  expect(requests).toMatchObject([{ by: 'Ada Studio', byUrl: null }]);
});

it('gives one design to anyone with its link, but only while it is approved', async () => {
  const [maker, judge] = [await to.person('ada'), await to.person('grace', 'admin')];
  const slug = await to.publish(maker, judge, {});
  const answer = await to.ask('GET', `/${slug}`);
  expect(answer.json()).toMatchObject({ slug, title: 'Glass clock', by: 'Ada Studio', likes: 0 });
  await to.ask('PATCH', `/${slug}`, judge, { decision: 'decline', reason: 'Not theirs' });
  expect((await to.ask('GET', `/${slug}`)).statusCode).toBe(404);
  // Our own picks have no page of this kind.
  expect((await to.ask('GET', '/cue')).statusCode).toBe(404);
  expect((await to.ask('GET', '/Not_A_Name')).statusCode).toBe(400);
});
