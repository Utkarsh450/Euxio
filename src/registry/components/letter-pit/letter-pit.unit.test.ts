import { expect, it } from 'vitest';
import { blast, movePit, pourBalls, type Ball } from './letter-pit.physics';

const pit = { width: 300, height: 200, gravity: 1, bounce: 0.45 };
const pour = () =>
  pourBalls(
    Array.from({ length: 14 }, () => 20),
    pit.width,
    () => 0.5,
  );
const run = (balls: Ball[], seconds: number, grip: Parameters<typeof movePit>[3] = null) => {
  for (let time = 0; time < seconds; time += 1 / 60) movePit(balls, pit, 1 / 60, grip);
};

it('piles the balls up inside the pit, and they come to rest', () => {
  const balls = pour();
  expect(balls.every(({ y }) => y < 0)).toBe(true);
  run(balls, 8);
  for (const [at, one] of balls.entries()) {
    expect(one.x).toBeGreaterThanOrEqual(20);
    expect(one.x).toBeLessThanOrEqual(280);
    expect(one.y).toBeLessThanOrEqual(180);
    for (const two of balls.slice(at + 1)) {
      expect(Math.hypot(one.x - two.x, one.y - two.y)).toBeGreaterThan(38);
    }
  }
  const before = balls.map(({ x, y }) => [x, y]);
  const turned = balls.map(({ angle }) => angle);
  run(balls, 0.5);
  for (const [at, { angle }] of balls.entries()) {
    expect(Math.abs(angle - (turned[at] ?? 0)) * 20).toBeLessThan(1);
  }
  for (const [at, { x, y }] of balls.entries()) {
    expect(Math.hypot(x - (before[at]?.[0] ?? 0), y - (before[at]?.[1] ?? 0))).toBeLessThan(1);
  }
});

it('follows the hand, and pushes others away', () => {
  const balls = pour();
  run(balls, 6);
  const [ball] = balls;
  if (!ball) throw new Error('no ball');
  run(balls, 1, { ball, x: 150, y: 60 });
  expect(Math.hypot(ball.x - 150, ball.y - 60)).toBeLessThan(6);
  run(balls, 4);
  expect(ball.y).toBeGreaterThan(100);
});

it('throws the near ones the furthest', () => {
  const balls = pour();
  run(balls, 6);
  blast(balls, 150, 200, 400);
  expect(balls.every(({ speedY }) => speedY < 0)).toBe(true);
  run(balls, 8);
  expect(balls.every(({ y }) => y > 0 && y <= 180)).toBe(true);
});
