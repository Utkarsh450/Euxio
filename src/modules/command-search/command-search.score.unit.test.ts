import { describe, expect, it } from 'vitest';
import { searchItems } from './command-search.filter';
import { isTypo, scoreItem } from './command-search.score';

const items = [
  { slug: 'loading', name: 'Loading card', description: 'A toast of grey', keywords: 'skeleton' },
  { slug: 'code', name: 'One-time code', description: 'Four digits', keywords: 'otp pin' },
  { slug: 'board', name: 'Task board', description: 'Cards in columns', keywords: 'kanban' },
];
const slugs = (query: string) => searchItems(items, query).map(({ slug }) => slug);

describe('isTypo', () => {
  it.each([
    ['tost', 'toast', true],
    ['toaast', 'toast', true],
    ['toest', 'toast', true],
    ['taost', 'toast', true],
    ['toast', 'toast', false],
    ['tosta', 'toast', false],
    ['tt', 'toast', false],
  ])('%s for %s: %s', (typed, word, expected) => {
    expect(isTypo(typed, word)).toBe(expected);
  });
});

describe('scoreItem', () => {
  it('finds other words for the same thing', () => {
    expect(slugs('otp')).toEqual(['code']);
    expect(slugs('kanban')).toEqual(['board']);
  });

  it('forgives one wrong letter, but not in short words', () => {
    expect(slugs('skeletn')).toEqual(['loading']);
    expect(slugs('kanbna')).toEqual(['board']);
    expect(slugs('oto')).toEqual([]);
  });

  it('puts the name before other matches', () => {
    expect(slugs('card')).toEqual(['loading', 'board']);
    expect(slugs('one time')).toEqual(['code']);
  });

  it('is never above zero when one word does not fit', () => {
    for (const item of items) expect(scoreItem('code zebra', item)).toBe(0);
  });

  it('treats signs only as an empty search', () => {
    expect(slugs(' -- ')).toHaveLength(items.length);
  });
});
