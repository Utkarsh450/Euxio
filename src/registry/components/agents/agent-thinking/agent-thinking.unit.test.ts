import { expect, it } from 'vitest';
import { spent, spentInWords } from './agent-thinking.time';

it('writes and says how long it took', () => {
  expect([0, 8.4, 64, 120].map(spent)).toEqual(['0s', '8s', '1m 04s', '2m 00s']);
  expect([1, 8, 61, 120].map(spentInWords)).toEqual([
    '1 second',
    '8 seconds',
    '1 minute 1 second',
    '2 minutes',
  ]);
});
