import { expect, it } from 'vitest';
import { clampLevel, radiusAt, shapes } from './voice-threads.shape';

const angles = Array.from({ length: 60 }, (_, index) => (index / 60) * Math.PI * 2);
const largest = (loud: number, state: keyof typeof shapes) =>
  Math.max(...angles.map((angle) => radiusAt(angle, 0.5, 0, loud, shapes[state])));

it('opens with a voice, but only while it listens or speaks', () => {
  expect(largest(1, 'speaking')).toBeGreaterThan(largest(0, 'speaking') + 0.1);
  expect(largest(1, 'listening')).toBeGreaterThan(largest(0, 'listening'));
  expect(largest(1, 'thinking')).toBe(largest(0, 'thinking'));
});

it.each(['idle', 'listening', 'thinking', 'speaking'] as const)(
  'stays inside while %s',
  (state) => {
    for (const time of [0, 1.7, 4]) {
      for (const part of [0, 0.5, 1]) {
        for (const angle of angles) {
          const radius = radiusAt(angle, part, time, 1, shapes[state]);
          expect(radius).toBeLessThan(1.02);
          expect(radius).toBeGreaterThan(0);
        }
      }
    }
  },
);

const at = (angle: number) => radiusAt(angle, 0.3, 2, 0.6, shapes.speaking);

it('closes every thread without a seam', () => {
  expect(at(Math.PI * 2)).toBeCloseTo(at(0));
});

it('takes no nonsense for a level', () => {
  expect([-1, 0.4, 7, Number.NaN].map(clampLevel)).toEqual([0, 0.4, 1, 0]);
});
