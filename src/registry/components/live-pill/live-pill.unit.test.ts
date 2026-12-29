import { expect, it } from 'vitest';
import { percentOf } from './live-pill.logic';

it('rounds, and stays between 0 and 100', () => {
  expect([-1, 0.456, 7].map(percentOf)).toEqual([0, 46, 100]);
});
