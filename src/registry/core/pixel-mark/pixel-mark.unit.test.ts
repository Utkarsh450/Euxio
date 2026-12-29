import { expect, it } from 'vitest';
import { lightAt, moves, SIDE, type PixelActivity } from './pixel-mark.patterns';

const all = Array.from({ length: SIDE * SIDE }, (_, index) => index);
const drawn = (activity: PixelActivity, step: number) =>
  all.map((index) => lightAt(activity, index, step));

it.each(['queued', 'thinking', 'searching', 'writing', 'waiting', 'done', 'failed'] as const)(
  'always shows something while %s, and never too bright',
  (activity) => {
    for (let step = 0; step < 60; step += 1) {
      const lights = drawn(activity, step);
      expect(Math.max(...lights)).toBeGreaterThan(0.3);
      expect(lights.every((light) => light >= 0 && light <= 1)).toBe(true);
    }
  },
);

it('moves only while there is something going on', () => {
  for (const activity of ['thinking', 'searching', 'writing', 'waiting'] as const) {
    const pictures = Array.from({ length: 30 }, (_, step) => drawn(activity, step).join());
    expect(moves(activity)).toBe(true);
    expect(new Set(pictures).size).toBeGreaterThan(1);
  }
  expect(moves('done')).toBe(false);
  expect(drawn('done', 1)).toEqual(drawn('done', 9));
});
