import { expect, it } from 'vitest';
import { createGlass, leapOf, slosh, splash } from './living-nav.ink';

it('sloshes after a splash, spills nothing, and comes to rest', () => {
  const glass = createGlass(1);
  expect(slosh(glass, 1 / 60)).toBe(false);
  splash(glass, 0.3, 90);
  let most = 0;
  let frames = 0;
  while (slosh(glass, 1 / 60) && frames < 900) {
    frames += 1;
    most = Math.max(most, ...glass.rise.map(Math.abs));
  }
  expect(frames).toBeGreaterThan(20);
  expect(frames).toBeLessThan(600);
  expect(most).toBeLessThan(40);
});

it('leaps higher the further it goes, and never takes long', () => {
  const [near, far] = [leapOf(0, 60), leapOf(300, 0)];
  expect(far.high).toBeGreaterThan(near.high);
  expect(far.lasts).toBeGreaterThan(near.lasts);
  expect(leapOf(0, 9000).lasts).toBeLessThanOrEqual(0.6);
});
