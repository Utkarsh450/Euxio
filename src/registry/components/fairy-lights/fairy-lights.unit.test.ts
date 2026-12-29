import { expect, it } from 'vitest';
import { brushRope, HANG, hangRope, swingRope, unrest } from './fairy-lights.rope';

const calm = () => 0;
const rest = (rope: ReturnType<typeof hangRope>, steps: number) => {
  for (let step = 0; step < steps; step += 1) swingRope(rope, calm);
};

it('hangs between the sides, lowest in the middle, and comes to rest', () => {
  const rope = hangRope(600, 10, 60, 60);
  rest(rope, 2400);
  const { knots, bulbs } = rope;
  expect(bulbs).toHaveLength(10);
  expect(knots[0]).toMatchObject({ x: 0, y: 10 });
  expect(knots.at(-1)).toMatchObject({ x: 600, y: 10 });
  const lowest = Math.max(...knots.map(({ y }) => y));
  expect(knots[10]?.y).toBeCloseTo(lowest, 0);
  expect(lowest).toBeGreaterThan(50);
  expect(lowest).toBeLessThan(110);
  expect(unrest(rope)).toBeLessThan(0.02);
});

it('keeps its bulbs on the string while it swings', () => {
  const rope = hangRope(600, 10, 60, 60);
  brushRope(rope, { x: 300, y: 70 }, { x: 3, y: 0 }, 80);
  expect(unrest(rope)).toBeGreaterThan(1);
  for (let step = 0; step < 300; step += 1) {
    swingRope(rope, calm);
    for (const { knot, end } of rope.bulbs) {
      const from = rope.knots[knot];
      if (!from) throw new Error('no knot');
      expect(Math.abs(Math.hypot(end.x - from.x, end.y - from.y) - HANG)).toBeLessThan(1);
    }
  }
});
