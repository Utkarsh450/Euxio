import { expect, it } from 'vitest';
import { liquidPath } from './flood-button.liquid';

const button = { x: 10, y: 20, width: 160, height: 48 };
const spots = (path: string) =>
  [...(path.split('Z')[0] ?? '').matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => ({
    x: Number(m[1]),
    y: Number(m[2]),
  }));

it('is dry at first, and covers every corner when it is full', () => {
  expect(liquidPath({ ...button, level: 0 })).toBe('M0 0Z');
  const far = Math.hypot(150, 28);
  for (const { x, y } of spots(liquidPath({ ...button, level: 1 }))) {
    expect(Math.hypot(x - 10, y - 20)).toBeGreaterThan(far);
  }
});

it('is rough on the way, with drops ahead of it, and calm at the end', () => {
  const drops = (level: number) => liquidPath({ ...button, level }).split('Z').length - 2;
  expect(drops(0.5)).toBe(5);
  expect(drops(1)).toBe(0);
  const reach = spots(liquidPath({ ...button, level: 0.5 })).map(({ x, y }) =>
    Math.hypot(x - 10, y - 20),
  );
  expect(Math.max(...reach) / Math.min(...reach)).toBeGreaterThan(1.15);
});
