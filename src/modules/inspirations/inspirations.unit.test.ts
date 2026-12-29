import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { showcaseItems } from '@/modules/showcase';
import { readPage } from './inspirations.api';
import { teamSites as sites } from './inspirations.content';

it('links to every site once, over a safe connection', () => {
  const addresses = sites.map(({ url }) => url);
  expect(new Set(addresses).size).toBe(addresses.length);
  expect(addresses.every((url) => url.startsWith('https://'))).toBe(true);
});

it('names only components that exist, each after one site', () => {
  const made = sites.flatMap((site) => site.made ?? []);
  const real = new Set<string>(showcaseItems.map(({ slug }) => slug));
  expect(made.filter((slug) => !real.has(slug))).toEqual([]);
  expect(new Set(made).size).toBe(made.length);
});

it('is the same list as in the database', () => {
  const sql = readFileSync('server/migrations/0004_inspirations.sql', 'utf8');
  for (const { slug, name, url, idea } of sites) {
    expect(sql).toContain(`('${slug}', '${name}', '${url}', '${idea}')`);
  }
  expect(sql.match(/^ {2}\('/gm)).toHaveLength(sites.length);
});

const design = {
  slug: 'clock-1',
  title: 'Clock',
  url: 'https://ada.design',
  idea: 'The light moves',
  by: 'Ada',
  byUrl: 'https://social.design/@ada',
  hasVideo: true,
  likes: 2,
  views: 9,
};

it('leaves out designs that look wrong or lead somewhere unsafe', () => {
  const broken = [{ ...design, likes: -1 }, { ...design, title: 7 }, null];
  expect(readPage({ designs: [design, ...broken], next: 'x' })).toEqual({
    designs: [design],
    next: 'x',
  });
  const [unsafe] = readPage({
    designs: [{ ...design, url: 'javascript:alert(1)', byUrl: 'javascript:alert(1)' }],
  }).designs;
  expect(unsafe).toMatchObject({ url: null, byUrl: null });
  expect(readPage({ designs: [], next: 3 }).next).toBeNull();
  expect(() => readPage({})).toThrow('no designs');
});
