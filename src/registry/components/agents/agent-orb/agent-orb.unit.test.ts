import { expect, it } from 'vitest';
import { atRest, followLevel, goalOf, stepMix } from './agent-orb.states';

it('becomes the new state, and never leaps on the way', () => {
  let mix = goalOf('thinking');
  for (let frame = 0; frame < 180; frame += 1) {
    const next = stepMix(mix, 'speaking', 1 / 60);
    expect(Math.abs(next.speak - mix.speak)).toBeLessThan(0.1);
    mix = next;
  }
  expect(mix.speak).toBeCloseTo(1, 2);
  expect(mix.think).toBeCloseTo(0, 2);
});

it('can turn around at any moment', () => {
  const halfway = stepMix(atRest, 'done', 0.1);
  const back = stepMix(halfway, 'idle', 1 / 60);
  expect(back.done).toBeLessThan(halfway.done);
  expect(back.done).toBeGreaterThan(0);
});

it('follows a voice up quickly, and down slowly', () => {
  const up = followLevel(0, 1, 1 / 60);
  const down = 1 - followLevel(1, 0, 1 / 60);
  expect(up).toBeGreaterThan(down * 2);
  expect(followLevel(0.5, Number.NaN, 1)).toBeLessThan(0.5);
  expect(followLevel(0, 99, 10)).toBeLessThanOrEqual(1);
});
