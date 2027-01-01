import { expect, it } from 'vitest';
import { leftText, nextOf } from './habit-widget.logic';

it('adds up to the goal, then starts again', () => {
  expect(nextOf(10, 40, 10)).toBe(20);
  expect(nextOf(35, 40, 10)).toBe(40);
  expect(nextOf(40, 40, 10)).toBe(0);
});

it('says what is left', () => {
  expect(leftText(15, 40, 'min')).toBe('25 min left');
  expect(leftText(40, 40, 'min')).toBe('Done for today');
});
