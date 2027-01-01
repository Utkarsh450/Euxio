import { expect, it } from 'vitest';
import { foldAt, letsGo } from './peel-sticker.fold';

const size = { width: 200, height: 100 };

it('puts the corner exactly where it is pulled', () => {
  for (const corner of [
    { x: 150, y: 60 },
    { x: 40, y: 90 },
    { x: 199, y: 20 },
  ]) {
    const [a = 0, b = 0, c = 0, d = 0, e = 0, f = 0] = (
      foldAt(corner, size).turn.match(/-?[\d.]+/g) ?? []
    ).map(Number);
    expect(a * 200 + c * 100 + e).toBeCloseTo(corner.x, 1);
    expect(b * 200 + d * 100 + f).toBeCloseTo(corner.y, 1);
  }
});

it('cuts the sheet in two along the fold', () => {
  // Straight to the left: the fold is upright, halfway.
  const fold = foldAt({ x: 100, y: 100 }, size);
  expect(fold.front).toContain('150px');
  expect(fold.front).not.toContain('200px');
  expect(fold.back).toContain('200px 100px');
  expect(fold.angle).toBe(90);
  expect(fold.start).toBe(150);
  // Nothing sticks anymore once it is turned over.
  expect(foldAt({ x: -300, y: -100 }, size).front).toBe('polygon(0 0, 0 0, 0 0)');
});

it('lets go only after a long pull', () => {
  expect(letsGo({ x: 120, y: 60 }, size)).toBe(false);
  expect(letsGo({ x: 10, y: 10 }, size)).toBe(true);
});
