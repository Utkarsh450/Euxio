import { expect, it } from 'vitest';
import { createEcho, PAST } from './voice-edge.sound';

it('sends a sound along the edge, and forgets it at the end', () => {
  const echo = createEcho();
  for (let i = 0; i < 6; i += 1) echo.hear(1, 1 / 60);
  const loud = echo.past[0] ?? 0;
  expect(loud).toBeGreaterThan(0.8);
  expect(echo.past[20]).toBe(0);
  for (let i = 0; i < 20; i += 1) echo.hear(0, 1 / 60);
  expect(echo.past[0]).toBeLessThan(0.2);
  expect(echo.past[20]).toBeCloseTo(loud);
  for (let i = 0; i < PAST * 3; i += 1) echo.hear(0, 1 / 60);
  expect(echo.isQuiet).toBe(true);
});

it('is as fast on a slow screen, and never louder than all', () => {
  const [quick, slow] = [createEcho(), createEcho()];
  for (let i = 0; i < 40; i += 1) quick.hear(5, 1 / 120);
  for (let i = 0; i < 10; i += 1) slow.hear(5, 1 / 30);
  expect(quick.past.filter((one) => one > 0)).toHaveLength(20);
  expect(slow.past.filter((one) => one > 0)).toHaveLength(20);
  expect(Math.max(...quick.past)).toBeLessThanOrEqual(1);
});
