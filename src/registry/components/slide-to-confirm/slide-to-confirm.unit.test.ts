import { describe, expect, it } from 'vitest';
import { HANDLE, slideProgress } from './slide-to-confirm.progress';

describe('slideProgress', () => {
  const width = 200 + HANDLE;

  it('follows the pointer and stays on the track', () => {
    expect(slideProgress(0, 100, width)).toBe(0.5);
    expect(slideProgress(0.5, 50, width)).toBe(0.75);
    expect(slideProgress(0, -40, width)).toBe(0);
    expect(slideProgress(0.5, 900, width)).toBe(1);
  });

  it('does not move when there is no room', () => {
    expect(slideProgress(0, 50, 0)).toBe(0);
  });
});
