import { expect, it } from 'vitest';
import { canOpen, isAnswered, optionForKey, pick } from './question-cards.logic';

const options = [
  { id: 'a', label: 'A' },
  { id: 'b', label: 'B' },
];
const one = { id: 'one', title: 'One?', options };
const many = { id: 'many', title: 'Many?', options, multiple: true };

it('replaces a single answer and collects multiple ones', () => {
  expect(pick(pick({}, one, 'a'), one, 'b')).toEqual({ one: ['b'] });
  expect(pick(pick({}, many, 'a'), many, 'b')).toEqual({ many: ['a', 'b'] });
});

it('takes an answer back on the second click', () => {
  expect(pick({ one: ['a'] }, one, 'a')).toEqual({ one: [] });
  expect(pick({ many: ['a', 'b'] }, many, 'a')).toEqual({ many: ['b'] });
  expect(isAnswered({ one: [] }, one)).toBe(false);
});

it.each([
  ['1', 'a'],
  ['2', 'b'],
  ['3', undefined],
  ['0', undefined],
  ['Enter', undefined],
])('key %s chooses %s', (key, id) => {
  expect(optionForKey(key, one)).toBe(id);
});

it('opens a question once all earlier ones have an answer', () => {
  expect(canOpen(0, {}, [one, many])).toBe(true);
  expect(canOpen(1, {}, [one, many])).toBe(false);
  expect(canOpen(1, { one: ['a'] }, [one, many])).toBe(true);
});
