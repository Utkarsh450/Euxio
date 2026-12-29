import { expect, it } from 'vitest';
import { newJelly, rests, shapeOf, wobble, type Hold } from './jelly-text.motion';

const row = () => Array.from({ length: 5 }, newJelly);
const run = (letters: ReturnType<typeof row>, seconds: number, hold: Hold | null = null) => {
  for (let time = 0; time < seconds; time += 1 / 60) wobble(letters, 1 / 60, 1, hold);
};

it('follows the hand, and takes its neighbors along a little', () => {
  const letters = row();
  run(letters, 1, { at: 2, tall: 0.8, lean: 0.3 });
  expect(letters[2]?.tall).toBeCloseTo(0.8, 2);
  const near = letters[1]?.tall ?? 0;
  const far = letters[0]?.tall ?? 0;
  expect(near).toBeGreaterThan(0.05);
  expect(near).toBeLessThan(0.5);
  expect(far).toBeLessThan(near);
  expect(letters[3]?.tall).toBeCloseTo(near, 5);
});

it('snaps back past its shape, wobbles, and rests', () => {
  const letters = row();
  run(letters, 1, { at: 2, tall: 0.8, lean: 0 });
  let flattest = 0;
  for (let frame = 0; frame < 40; frame += 1) {
    run(letters, 1 / 60);
    flattest = Math.min(flattest, letters[2]?.tall ?? 0);
  }
  expect(flattest).toBeLessThan(-0.2);
  run(letters, 5);
  expect(letters.every(rests)).toBe(true);
});

it('keeps the same amount of jelly', () => {
  expect(shapeOf(newJelly())).toContain('scale(1.0000, 1.0000)');
  expect(shapeOf({ ...newJelly(), tall: 0.44 })).toContain('scale(0.8333, 1.4400)');
});
