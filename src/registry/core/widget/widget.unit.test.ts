import { expect, it } from 'vitest';
import { clockText, compact, linePath } from './widget.format';

it.each([
  [0, '0:00'],
  [67.9, '1:07'],
  [3729, '1:02:09'],
  [-4, '0:00'],
])('writes %d seconds as %s', (seconds, text) => {
  expect(clockText(seconds)).toBe(text);
});

it('shortens large numbers', () => {
  expect(compact(980)).toBe('980');
  expect(compact(14_200)).toBe('14.2k');
});

it('draws a line from edge to edge, with the highest value on top', () => {
  expect(linePath([0, 10])).toBe('M0.00,94.00 L100.00,6.00');
  expect(linePath([3, 3])).toBe('M0.00,50.00 L100.00,50.00');
});
