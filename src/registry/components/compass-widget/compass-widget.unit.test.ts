import { expect, it } from 'vitest';
import { nameOf, nearest } from './compass-widget.logic';

it.each([
  [0, 'N'],
  [359, 'N'],
  [44, 'NE'],
  [180, 'S'],
  [-90, 'W'],
])('calls %i degrees %s', (heading, name) => {
  expect(nameOf(heading)).toBe(name);
});

it('turns the short way round', () => {
  expect(nearest(350, 10)).toBe(370);
  expect(nearest(10, 350)).toBe(-10);
  expect(nearest(725, 0)).toBe(720);
});
