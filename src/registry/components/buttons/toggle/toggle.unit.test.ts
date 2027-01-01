import { describe, expect, it } from 'vitest';
import { dragTo, STRETCH, THUMB, thumbLeft, TRAVEL } from './toggle.shape';

describe('dragTo', () => {
  it('follows the pointer and stays inside the track', () => {
    expect(dragTo(0, TRAVEL / 2)).toBe(0.5);
    expect(dragTo(1, -TRAVEL / 2)).toBe(0.5);
    expect(dragTo(0, -30)).toBe(0);
    expect(dragTo(0, 300)).toBe(1);
  });
});

const right = (stretch: number) => thumbLeft(1, stretch) + THUMB + stretch * STRETCH;

describe('thumbLeft', () => {
  it('keeps the same outer edge while it stretches', () => {
    expect(thumbLeft(0, 0)).toBe(thumbLeft(0, 1));
    expect(right(0)).toBe(right(1));
  });
});
