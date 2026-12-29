import { describe, expect, it } from 'vitest';
import { moveIndex, searchItems } from './command-search.filter';

const items = [
  { slug: 'a', name: 'Skeleton', description: 'Shown before a toast' },
  { slug: 'b', name: 'Toast', description: 'Short messages, with undo' },
];
const slugs = (query: string) => searchItems(items, query).map(({ slug }) => slug);

describe('searchItems', () => {
  it('returns everything for an empty query', () => {
    expect(slugs('  ')).toEqual(['a', 'b']);
  });

  it('puts name matches first and ignores case', () => {
    expect(slugs('TOAST')).toEqual(['b', 'a']);
  });

  it('needs every word, in any order', () => {
    expect(slugs('undo toast')).toEqual(['b']);
    expect(slugs('undo skeleton')).toEqual([]);
  });
});

describe('moveIndex', () => {
  it('wraps at both ends and copes with no results', () => {
    expect(moveIndex(1, 1, 2)).toBe(0);
    expect(moveIndex(0, -1, 2)).toBe(1);
    expect(moveIndex(0, 1, 0)).toBe(0);
    expect(moveIndex(-1, 1, 3)).toBe(0);
    expect(moveIndex(-1, -1, 3)).toBe(2);
  });
});
