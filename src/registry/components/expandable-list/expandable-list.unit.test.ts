import { expect, it } from 'vitest';
import { toggled } from './expandable-list.hook';

it.each([
  [null, 'a', 'a'],
  ['a', 'a', null],
  ['a', 'b', 'b'],
])('with %s open, pressing %s leaves %s open', (openId, id, next) => {
  expect(toggled(openId, id)).toBe(next);
});
