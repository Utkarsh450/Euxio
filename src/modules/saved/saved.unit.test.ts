import { expect, it } from 'vitest';
import { handOver, nothingSaved, parseSaved, parseSlugs, receive, toggleSlug } from './saved.list';

const save = (slug: string) => ({ slug, saved: true });
const remove = (slug: string) => ({ slug, saved: false });

it('adds the newest first and removes it again', () => {
  const both = toggleSlug(toggleSlug(nothingSaved, 'toast'), 'dock');
  expect(both).toEqual({ slugs: ['dock', 'toast'], owner: null, changes: [] });
  expect(toggleSlug(both, 'dock').slugs).toEqual(['toast']);
});

it('remembers what the account does not know, each component once', () => {
  const start = { slugs: ['toast'], owner: 'ada', changes: [] };
  const one = toggleSlug(toggleSlug(start, 'dock'), 'toast');
  expect(one.changes).toEqual([save('dock'), remove('toast')]);
  expect(toggleSlug(one, 'dock').changes).toEqual([remove('toast'), remove('dock')]);
});

it('keeps only what makes sense from the browser', () => {
  expect(parseSlugs(['toast', 4, null, '', '../x', 'toast', 'dock'])).toEqual(['toast', 'dock']);
  expect(parseSlugs('toast')).toEqual([]);
  expect(parseSaved(null)).toEqual(nothingSaved);
  // What was saved before accounts existed.
  expect(parseSaved({ slugs: ['toast'] })).toEqual({ ...nothingSaved, slugs: ['toast'] });
  expect(
    parseSaved({
      slugs: [],
      owner: 'ada',
      changes: [save('dock'), remove('dock'), 7, { slug: 1 }],
    }),
  ).toEqual({ slugs: [], owner: 'ada', changes: [remove('dock')] });
});

it('brings what was saved before the login into the account, in the same order', () => {
  const data = handOver({ ...nothingSaved, slugs: ['dock', 'toast'] }, 'ada');
  expect(data).toEqual({
    slugs: ['dock', 'toast'],
    owner: 'ada',
    changes: [save('toast'), save('dock')],
  });
  expect(handOver(data, 'ada')).toBe(data);
});

it('never gives the list of one person to the next', () => {
  const adas = { slugs: ['toast'], owner: 'ada', changes: [save('toast')] };
  expect(handOver(adas, 'bob')).toEqual({ slugs: [], owner: 'bob', changes: [] });
  expect(handOver(adas, null)).toEqual(nothingSaved);
});

it('takes the list of the account, but keeps what changed while it waited', () => {
  const sent = [save('toast'), save('dock')];
  const now = {
    slugs: ['huddle', 'toast'],
    owner: 'ada',
    changes: [save('toast'), remove('dock'), save('huddle')],
  };
  expect(receive(now, sent, ['dock', 'toast', 'from-phone'])).toEqual({
    slugs: ['huddle', 'toast', 'from-phone'],
    owner: 'ada',
    changes: [remove('dock'), save('huddle')],
  });
});
