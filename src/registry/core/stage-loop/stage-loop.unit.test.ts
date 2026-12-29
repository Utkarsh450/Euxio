import { expect, it } from 'vitest';
import { near, swing } from './stage-loop.motion';

it('swings to its goal and comes to rest, also in long steps', () => {
  for (const seconds of [1 / 120, 1 / 60, 0.05]) {
    const part = { at: 0, speed: 0 };
    let frames = 0;
    while (swing(part, 1, seconds) && frames < 1000) frames += 1;
    expect(part).toEqual({ at: 1, speed: 0 });
    expect(frames * seconds).toBeLessThan(2.5);
  }
});

it('comes as close in one step as in two halves', () => {
  expect(near(near(0, 1, 0.1, 5), 1, 0.1, 5)).toBeCloseTo(near(0, 1, 0.2, 5));
});
