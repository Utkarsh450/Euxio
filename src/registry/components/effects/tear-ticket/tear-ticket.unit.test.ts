import { expect, it } from 'vitest';
import { GIVES_WAY, hingeOf, isFlick, openAngle, pulled } from './tear-ticket.pull';

it('opens further with every pixel, and never past the last bit of paper', () => {
  const angles = [0, 20, 50, 90, GIVES_WAY].map(openAngle);
  expect(angles).toEqual(angles.toSorted((a, b) => a - b));
  expect(angles[0]).toBe(0);
  expect(openAngle(GIVES_WAY * 4)).toBe(openAngle(GIVES_WAY));
});

it('does not open when it is pushed up', () => {
  expect(pulled(0, -40)).toBe(0);
  expect(pulled(-40, 10)).toBe(20);
});

it('hangs from the corner that is not held', () => {
  expect(hingeOf(250, 300)).toBe('left');
  expect(hingeOf(20, 300)).toBe('right');
});

it('comes off with a quick pull, but not with a nudge', () => {
  expect(isFlick(40, 900)).toBe(true);
  expect(isFlick(10, 2000)).toBe(false);
  expect(isFlick(60, 200)).toBe(false);
});
