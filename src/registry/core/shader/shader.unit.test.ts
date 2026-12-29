import { expect, it } from 'vitest';
import { createPace } from './shader.pace';

const run = (pace: ReturnType<typeof createPace>, seconds: number, frames: number) => {
  let share = 1;
  for (let frame = 0; frame < frames; frame += 1) share = pace.next(seconds);
  return share;
};

it('keeps every pixel on a fast device, also with a slow frame now and then', () => {
  const pace = createPace();
  for (let round = 0; round < 50; round += 1) {
    expect(run(pace, 1 / 60, 9)).toBe(1);
    expect(pace.next(0.05)).toBe(1);
  }
});

it('draws fewer pixels when it stays slow, but never too few', () => {
  const pace = createPace();
  expect(run(pace, 0.05, 24)).toBe(0.75);
  expect(run(pace, 0.05, 2000)).toBe(0.4);
});
