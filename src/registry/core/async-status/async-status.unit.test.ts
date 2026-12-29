import { describe, expect, it } from 'vitest';
import { isSettled } from './async-status';

describe('isSettled', () => {
  it.each([
    ['idle', false],
    ['pending', false],
    ['success', true],
    ['error', true],
  ] as const)('%s -> %s', (status, expected) => {
    expect(isSettled(status)).toBe(expected);
  });
});
