import { describe, expect, it } from 'vitest';
import { progressText, removeItem, toggleItem } from './checklist.items';

const items = [
  { id: 'a', text: 'A', done: false },
  { id: 'b', text: 'B', done: true },
];

it('toggles and removes only the matching item', () => {
  expect(toggleItem(items, 'a').map(({ done }) => done)).toEqual([true, true]);
  expect(removeItem(items, 'a')).toEqual([items[1]]);
  expect(removeItem(items, 'gone')).toEqual(items);
});

describe('progressText', () => {
  it('describes nothing, some and all', () => {
    expect(progressText([])).toBe('Nothing yet');
    expect(progressText(items)).toBe('1 of 2 done');
    expect(progressText(toggleItem(items, 'a'))).toBe('All done');
  });
});
