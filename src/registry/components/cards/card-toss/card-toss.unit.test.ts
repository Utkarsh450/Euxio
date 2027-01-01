import { expect, it } from 'vitest';
import { flightOf } from './card-toss.stage';

it('lies on the left, flies, and lies on the right', () => {
  expect(flightOf(2, 0, 9)).toMatchObject({ x: -1, part: 0 });
  expect(flightOf(2, 2.5, 9)).toMatchObject({ x: 0, air: 1 });
  expect(flightOf(2, 9, 9)).toMatchObject({ x: 1, part: 1 });
});

it('takes the top card first, and puts it at the bottom of the other pile', () => {
  const left = [0, 1, 2].map((index) => flightOf(index, 0, 3).layer);
  const right = [0, 1, 2].map((index) => flightOf(index, 3, 3).layer);
  expect(left).toEqual([2, 1, 0]);
  expect(right).toEqual([0, 1, 2]);
});
