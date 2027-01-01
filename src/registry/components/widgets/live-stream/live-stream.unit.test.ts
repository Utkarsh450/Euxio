import { expect, it } from 'vitest';
import { changeOf, signed } from './live-stream.logic';

it('compares now with the start', () => {
  expect(changeOf([200, 50, 220])).toEqual({ now: 220, gained: 20, percent: 10 });
  expect(changeOf([0, 5]).percent).toBe(0);
  expect(changeOf([])).toEqual({ now: 0, gained: 0, percent: 0 });
});

it('always writes a sign', () => {
  expect(signed(1318)).toBe('+1,318');
  expect(signed(-40)).toBe('−40');
});
