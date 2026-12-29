import { afterEach, beforeEach, expect, it } from 'vitest';
import { askFor, design } from '../../../tests/inspirations.ts';
import { mp4, webp } from '../../../tests/pictures.ts';
import { makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { testEnv } from '../../../tests/test-env.ts';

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

it('lets three wait, also when more arrive at the same moment', async () => {
  const sent = await Promise.all(
    [1, 2, 3, 4, 5].map(async (at) =>
      to.ask('POST', '/requests', ada, design({ title: `Clock ${at}` })),
    ),
  );
  const statuses = sent.map(({ statusCode }) => statusCode);
  expect(statuses.filter((status) => status === 204)).toHaveLength(3);
  expect(statuses.filter((status) => status === 409)).toHaveLength(2);
});

it.each([
  ['no login', undefined, design(), 401],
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
    'a picture dressed up as a video',
    'ada',
    design({ video: { type: 'video/mp4', data: webp().toString('base64') } }),
    400,
  ],
  [
    'a video that is too large',
    'ada',
    design({ video: { type: 'video/mp4', data: mp4(8_000_001).toString('base64') } }),
    400,
  ],
  ['more than we ever read', 'ada', design({ title: 'a'.repeat(11_000_000) }), 413],
  [
    'an SVG',
    'ada',
    design({ picture: { type: 'image/svg+xml', data: webp().toString('base64') } }),
    400,
  ],
  [
    'a huge picture',
    'ada',
    design({ picture: { type: 'image/webp', data: webp(210_000).toString('base64') } }),
    400,
  ],
])('refuses %s', async (_name, who, payload, status) => {
  const answer = await to.ask('POST', '/requests', who && ada, payload);
  expect(answer.statusCode).toBe(status);
  expect(await waiting()).toEqual([]);
});

it('takes the largest picture that is allowed', async () => {
  const picture = { type: 'image/webp', data: webp(200_000).toString('base64') };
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

const video = (size?: number) => ({ type: 'video/mp4', data: mp4(size).toString('base64') });
const videos = async () => (await test.database.query('select 1 from inspiration_videos')).rowCount;

it('takes a video beside the picture, up to the largest, and shows it like the picture', async () => {
  await to.ask('POST', '/requests', ada, design({ video: video(8_000_000) }));
  const [first] = await waiting();
  expect(first).toMatchObject({ hasVideo: true });
  const path = `/${first?.slug}/video`;
  const bob = await to.person('bob');
  const statuses = await Promise.all(
    [ada, admin, bob, undefined].map(async (who) => (await to.ask('GET', path, who)).statusCode),
  );
  expect(statuses).toEqual([200, 200, 404, 404]);

  await to.ask('PATCH', `/${first?.slug}`, admin, { decision: 'approve' });
  expect((await to.ask('GET', '')).json().designs).toMatchObject([{ hasVideo: true }]);
  const shown = await to.ask('GET', path);
  expect(shown.rawPayload.equals(mp4(8_000_000))).toBe(true);
  expect(shown.headers).toMatchObject({
    'content-type': 'video/mp4',
    'accept-ranges': 'bytes',
    'cache-control': 'public, max-age=86400',
  });
});

it('sends the part of a video that a browser asks for', async () => {
  const slug = await to.publish(ada, admin, { video: video(300) });
  const get = async (range: string) =>
    test.app.inject({ url: `/inspirations/${slug}/video`, headers: { range } });
  const start = await get('bytes=0-1');
  expect(start.statusCode).toBe(206);
  expect(start.headers['content-range']).toBe('bytes 0-1/300');
  expect(start.rawPayload).toHaveLength(2);
  expect((await get('bytes=293-')).body).toBe('the end');
  expect((await get('bytes=300-')).statusCode).toBe(416);
});

it('forgets the video when it declines, and says when there is none', async () => {
  const slug = await to.publish(ada, admin, { video: video() });
  expect(await videos()).toBe(1);
  await to.ask('PATCH', `/${slug}`, admin, decisionOf('Not theirs'));
  expect(await videos()).toBe(0);

  const still = await to.publish(ada, admin, {});
  expect((await to.ask('GET', `/${still}`)).json()).toMatchObject({ hasVideo: false });
  expect((await to.ask('GET', `/${still}/video`)).statusCode).toBe(404);
});

const change = (more: object = {}) => ({
  title: 'Glass clock II',
  maker: 'Ada and Bob',
  makerUrl: null,
  url: 'https://ada.design/two',
  idea: null,
  ...more,
});
const rowsLeft = async () => {
  const tables = ['inspiration_pictures', 'inspiration_videos', 'inspiration_likes'];
  const counts = await Promise.all(
    tables.map(async (table) => (await test.database.query(`select 1 from ${table}`)).rowCount),
  );
  return counts;
};

it('lets an admin change a design, and shows it at once', async () => {
  const slug = await to.publish(ada, admin, {});
  await to.ask('GET', '');
  expect((await to.ask('PUT', `/${slug}`, admin, change())).statusCode).toBe(204);
  expect((await to.ask('GET', '')).json().designs).toMatchObject([
    {
      slug,
      title: 'Glass clock II',
      by: 'Ada and Bob',
      byUrl: null,
      url: 'https://ada.design/two',
    },
  ]);
  // One address belongs to one design.
  const taken = await to.ask('PUT', `/${slug}`, admin, change({ url: 'https://horizonx.so' }));
  expect(taken.statusCode).toBe(409);
  for (const wrong of [{ title: '' }, { url: 'http://ada.design' }, { idea: 'Short' }]) {
    // oxlint-disable-next-line no-await-in-loop -- one after another
    expect((await to.ask('PUT', `/${slug}`, admin, change(wrong))).statusCode).toBe(400);
  }
});

it('lets an admin delete a design, with everything that belongs to it', async () => {
  const slug = await to.publish(ada, admin, { video: video() });
  await to.ask('PUT', `/${slug}/like`, ada);
  await to.ask('GET', '');
  expect(await rowsLeft()).toEqual([1, 1, 1]);
  expect((await to.ask('DELETE', `/${slug}`, admin)).statusCode).toBe(204);
  expect(await rowsLeft()).toEqual([0, 0, 0]);
  expect((await to.ask('GET', '')).json().designs).toEqual([]);
  expect((await to.ask('DELETE', `/${slug}`, admin)).statusCode).toBe(404);
});

it('lets nobody else change or delete, and nobody our own picks or what still waits', async () => {
  const slug = await to.publish(ada, admin, {});
  await to.ask('POST', '/requests', ada, design({ title: 'Second' }));
  const [second] = await waiting();
  for (const [who, name, status] of [
    [ada, slug, 403],
    [undefined, slug, 401],
    [admin, 'cue', 404],
    [admin, second?.slug, 404],
  ] as const) {
    // oxlint-disable-next-line no-await-in-loop -- one person after another
    expect((await to.ask('PUT', `/${name}`, who, change())).statusCode).toBe(status);
    // oxlint-disable-next-line no-await-in-loop
    expect((await to.ask('DELETE', `/${name}`, who)).statusCode).toBe(status);
  }
  expect((await to.ask('GET', `/${slug}`)).json()).toMatchObject({ title: 'Glass clock' });
});

it('takes no designs when that is turned off', async () => {
  const closed = await makeTestApp({ ...testEnv, takesDesigns: false });
  try {
    const answer = await askFor(closed).ask('POST', '/requests', ada, design());
    expect(answer.statusCode).toBe(403);
    expect(answer.json()).toMatchObject({ error: { code: 'requests_closed' } });
  } finally {
    await closed.close();
  }
});
