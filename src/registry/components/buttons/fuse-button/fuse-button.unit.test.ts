import { expect, it } from 'vitest';
import { fuseOf } from './fuse-button.path';

it('runs once around the button and ends where it began', () => {
  const fuse = fuseOf(10, 20, 240, 60);
  expect(fuse.long).toBeCloseTo(2 * 180 + Math.PI * 60);
  expect(fuse.at(0)).toMatchObject({ x: 130, y: 20, angle: 0 });
  const end = fuse.at(fuse.long);
  expect(end.x).toBeCloseTo(130);
  expect(end.y).toBeCloseTo(20);
  const half = fuse.at(fuse.long / 2);
  expect(half.x).toBeCloseTo(130);
  expect(half.y).toBeCloseTo(80);
});

it('has no gaps, also in its bends', () => {
  const fuse = fuseOf(0, 0, 200, 50);
  for (let far = 1; far < fuse.long; far += 1) {
    const [a, b] = [fuse.at(far - 1), fuse.at(far)];
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeLessThan(1.01);
  }
});
