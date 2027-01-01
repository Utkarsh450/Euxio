import { expect, it } from 'vitest';
import { bringBack, changed, countText, forget } from './agent-memory.list';

const items = ['a', 'b', 'c'].map((id) => ({ id, text: id, isNew: true }));
const idsOf = (list: readonly { id: string }[]) => list.map(({ id }) => id).join('');

it('changes one line, and nothing for an empty or an equal text', () => {
  expect(changed(items, 'b', ' new \n words ')[1]).toEqual({
    id: 'b',
    text: 'new words',
    isNew: false,
  });
  expect(changed(items, 'b', '  ')).toBe(items);
  expect(changed(items, 'b', 'b')).toBe(items);
  expect(changed(items, 'x', 'new')).toBe(items);
});

it('forgets a line and brings it back to its place', () => {
  const next = forget(items, 'b');
  if (!next) throw new Error('It was there');
  expect(idsOf(next.items)).toBe('ac');
  expect(idsOf(bringBack(next.items, next.forgotten))).toBe('abc');
  // It came back another way already.
  expect(bringBack(items, next.forgotten)).toBe(items);
  expect(idsOf(bringBack([], next.forgotten))).toBe('b');
  expect(forget(items, 'x')).toBeNull();
});

it('counts in words', () => {
  expect([0, 1, 4].map(countText)).toEqual(['Nothing yet', '1 thing', '4 things']);
});
