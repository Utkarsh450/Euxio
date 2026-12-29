import { afterEach, beforeEach, expect, it } from 'vitest';
import { askFor } from '../../../tests/inspirations.ts';
import { makeTestApp, type TestApp } from '../../../tests/test-app.ts';
import { addViews, listCommunity, removeOldViews } from './inspirations.repository.ts';

let test: TestApp;
let to: ReturnType<typeof askFor>;
beforeEach(async () => {
  test = await makeTestApp();
  to = askFor(test);
});
afterEach(async () => test.close());

const countsOf = async (slug: string) => {
  const { rows } = await test.database.query(
    'select likes, views::int as views from inspirations where slug = $1',
    [slug],
  );
  return rows[0] as unknown;
};

it('shows our own picks to everyone', async () => {
  const answer = await to.ask('GET', '/team');
  expect(answer.json().counts).toHaveLength(13);
  expect(answer.json().counts[0]).toEqual({ slug: '21st-dev', likes: 0, views: 0 });
  expect((await to.ask('GET', '')).json()).toEqual({ designs: [], next: null });
});

it('counts one like per person, however often it arrives', async () => {
  const [ada, bob] = [await to.person('ada'), await to.person('bob')];
  const both = await Promise.all(
    [ada, ada, ada, bob, bob].map(async (who) => to.ask('PUT', '/cue/like', who)),
  );
  expect(both.map(({ statusCode }) => statusCode)).toEqual([200, 200, 200, 200, 200]);
  expect(await countsOf('cue')).toMatchObject({ likes: 2 });
  expect((await to.ask('GET', '/liked', ada)).json()).toEqual({ slugs: ['cue'] });

  expect((await to.ask('DELETE', '/cue/like', ada)).json()).toEqual({ likes: 1 });
  expect((await to.ask('DELETE', '/cue/like', ada)).json()).toEqual({ likes: 1 });
  expect((await to.ask('GET', '/liked', ada)).json()).toEqual({ slugs: [] });
  // The list everyone sees was kept from before, and has to be fresh.
  const team = (await to.ask('GET', '/team')).json<{ counts: { slug: string }[] }>().counts;
  expect(team.find(({ slug }) => slug === 'cue')).toMatchObject({ likes: 1 });
});

it('needs a login to like, and a design that is there', async () => {
  expect((await to.ask('PUT', '/cue/like')).statusCode).toBe(401);
  expect((await to.ask('GET', '/liked')).statusCode).toBe(401);
  const ada = await to.person('ada');
  expect((await to.ask('PUT', '/no-such/like', ada)).statusCode).toBe(404);
  expect((await to.ask('PUT', '/Not_A_Name/like', ada)).statusCode).toBe(400);
});

it('counts a person once a day for each design', async () => {
  const see = async (slugs: string[], ip: string, session?: string) =>
    to.ask('POST', '/views', session, { slugs }, ip);
  await Promise.all([1, 2, 3].map(async () => see(['cue', 'bencho'], '203.0.113.1')));
  await see(['cue'], '203.0.113.2');
  expect(await countsOf('cue')).toMatchObject({ views: 2 });
  expect(await countsOf('bencho')).toMatchObject({ views: 1 });
  // One account on two networks is one person.
  const ada = await to.person('ada');
  await see(['cue'], '203.0.113.8', ada);
  await see(['cue'], '203.0.113.9', ada);
  expect(await countsOf('cue')).toMatchObject({ views: 3 });
  const { rows } = await test.database.query('select * from inspiration_views');
  expect(JSON.stringify(rows)).not.toContain('203.0.113');
});

it('counts right when many look at the same designs at once', async () => {
  const slugs = ['cue', 'bencho', 'boardui', 'inspora'];
  const answers = await Promise.all(
    Array.from({ length: 40 }, async (_, at) =>
      to.ask(
        'POST',
        '/views',
        undefined,
        { slugs: at % 2 ? slugs : slugs.toReversed() },
        `203.0.113.${at}`,
      ),
    ),
  );
  expect(new Set(answers.map(({ statusCode }) => statusCode))).toEqual(new Set([204]));
  expect(await countsOf('inspora')).toMatchObject({ views: 40 });
});

it('counts again on the next day, and forgets who was here', async () => {
  const viewer = Buffer.alloc(16, 1);
  for (const day of ['2027-01-01', '2027-01-01', '2027-01-02', '2027-01-04']) {
    // oxlint-disable-next-line no-await-in-loop -- one day after another
    await addViews(test.database, ['cue'], viewer, day);
  }
  await removeOldViews(test.database, '2027-01-04');
  expect(await countsOf('cue')).toMatchObject({ views: 3 });
  const { rows } = await test.database.query('select day::text from inspiration_views');
  expect(rows).toEqual([{ day: '2027-01-04' }]);
});

it.each([
  ['nothing', []],
  ['one twice', ['cue', 'cue']],
  ['a strange name', ['../etc']],
  ['too many', Array.from({ length: 51 }, (_, at) => `item-${at}`)],
])('refuses to count %s', async (_name, slugs) => {
  expect((await to.ask('POST', '/views', undefined, { slugs })).statusCode).toBe(400);
});

it('gives every design exactly once, page by page, through the index', async () => {
  await to.person('ada');
  await test.database.query(
    `insert into inspirations (slug, source, user_id, maker, title, url, idea, status, approved_at, reviewed_at)
     select 'made-' || at, 'community', (select id from users limit 1), 'Ada', 'Made ' || at,
       'https://ada.design/' || at, 'One of a great many', 'approved',
       timestamptz '2027-01-01' + (at / 3) * interval '1 second', now()
     from generate_series(1, 3000) as at`,
  );
  await test.database.query('analyze inspirations');
  const seen: string[] = [];
  let path = '';
  for (let page = 0; page < 4; page += 1) {
    // oxlint-disable-next-line no-await-in-loop -- each page starts where the last one ended
    const answer = await to.ask('GET', path);
    const { designs, next } = answer.json<{ designs: { slug: string }[]; next: string }>();
    seen.push(...designs.map(({ slug }) => slug));
    path = `?cursor=${next}`;
  }
  expect(new Set(seen).size).toBe(48);
  expect(seen[0]).toBe('made-3000');

  let asked: { text: string; values: unknown[] } = { text: '', values: [] };
  const run = test.database.query;
  test.database.query = new Proxy(run, {
    apply(target, self, args: [string, unknown[]]) {
      asked = { text: args[0], values: args[1] };
      return Reflect.apply(target, self, args) as unknown;
    },
  });
  await listCommunity(test.database, { after: undefined, limit: 13 });
  const { rows } = await run(`explain ${asked.text}`, asked.values);
  const plan = JSON.stringify(rows);
  expect(plan).toContain('inspirations_newest_idx');
  expect(plan).not.toContain('Sort');
});
