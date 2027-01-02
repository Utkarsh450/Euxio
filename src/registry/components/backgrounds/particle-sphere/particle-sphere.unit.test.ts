import { expect, it } from 'vitest';
import { isOnBall, touchAt, turnBack, turnOf, type Vector } from './particle-sphere.hand';

/** What the shader does: column by column. */
const turned = (m: readonly number[], [x, y, z]: Vector): Vector => {
  const row = (i: number) => (m[i] ?? 0) * x + (m[i + 3] ?? 0) * y + (m[i + 6] ?? 0) * z;
  return [row(0), row(1), row(2)];
};

it('finds the grain that lies under the pointer, however the ball is turned', () => {
  for (const [yaw, tip] of [
    [0, 0],
    [0.7, 0.3],
    [-2.4, -1.1],
    [9, 1.2],
  ] as const) {
    const turn = turnOf(yaw, tip);
    const touch = touchAt(0.4, -0.3);
    const there = turned(turn, turnBack(turn, touch));
    for (const [i, value] of touch.entries()) expect(there[i]).toBeCloseTo(value);
  }
});

it('touches the front of the ball, and passes by next to it', () => {
  expect(touchAt(0, 0)).toEqual([0, 0, 1]);
  expect(Math.hypot(...touchAt(0.6, 0.5))).toBeCloseTo(1);
  expect(touchAt(2, 0)).toEqual([2, 0, 0]);
  expect(isOnBall(0.9, 0.2)).toBe(true);
  expect(isOnBall(1, 1)).toBe(false);
});
