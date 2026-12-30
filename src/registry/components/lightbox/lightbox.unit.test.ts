import { expect, it } from 'vitest';
import { fitOn, meaningOf } from './lightbox.fit';

it('makes a photo as large as the screen allows, in its own shape and in the middle', () => {
  for (const ratio of [0.5, 1, 1.5, 3]) {
    const { x, y, width, height } = fitOn({ width: 1200, height: 800 }, ratio);
    expect(width / height).toBeCloseTo(ratio);
    expect(x * 2 + width).toBeCloseTo(1200);
    expect(y * 2 + height).toBeCloseTo(800);
    expect(y).toBeGreaterThanOrEqual(76);
  }
});

it('understands a long pull, a quick flick, and a change of mind', () => {
  const calm = { x: 0, y: 0 };
  expect(meaningOf({ x: 10, y: 150 }, calm)).toBe('close');
  expect(meaningOf({ x: 0, y: 30 }, { x: 0, y: 900 })).toBe('close');
  expect(meaningOf({ x: -120, y: 5 }, calm)).toBe('next');
  expect(meaningOf({ x: 30, y: 0 }, { x: 800, y: 0 })).toBe('back');
  expect(meaningOf({ x: 20, y: 30 }, calm)).toBe('stay');
});
