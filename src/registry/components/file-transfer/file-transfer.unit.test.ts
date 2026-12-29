import { expect, it } from 'vitest';
import { leftText, sizeOf } from './file-transfer.logic';

it.each([
  [0, '0', 'B'],
  [999, '999', 'B'],
  [1_380_000_000, '1.38', 'GB'],
  [49_000_000, '49', 'MB'],
])('writes %d bytes as %s %s', (bytes, value, unit) => {
  expect(sizeOf(bytes)).toEqual({ value, unit });
});

it('says how long it still takes', () => {
  expect(leftText(100, 10)).toBe('10 s left');
  expect(leftText(9000, 100)).toBe('2 min left');
  expect(leftText(100, 0)).toBe('Paused');
});
