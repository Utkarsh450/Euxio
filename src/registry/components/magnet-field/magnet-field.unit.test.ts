import { expect, it } from 'vitest';
import { fieldAt, layNeedles, swing } from './magnet-field.motion';

const magnet = { x: 200, y: 100, angle: 0 };

it('covers the area evenly', () => {
  const needles = layNeedles(400, 200, 20);
  expect(needles).toHaveLength(200);
  expect(needles[0]).toMatchObject({ x: 10, y: 10 });
  expect(needles.at(-1)).toMatchObject({ x: 390, y: 190 });
});

it('points away from the north pole and back beside the magnet', () => {
  const front = fieldAt(magnet, 500, 100);
  expect(front.angle).toBeCloseTo(0);
  expect(front.pole).toBeGreaterThan(0.9);
  expect(fieldAt(magnet, -100, 100).pole).toBeLessThan(-0.9);
  expect(Math.abs(fieldAt(magnet, 200, 400).angle)).toBeCloseTo(Math.PI);
  expect(front.strength).toBeLessThan(fieldAt(magnet, 260, 100).strength);
});

it('swings the shorter way, past its goal, and rests', () => {
  const needle = { x: 0, y: 0, angle: 0.2, speed: 0 };
  const goal = Math.PI * 2 - 0.4;
  let furthest = 0.2;
  let frames = 0;
  while (swing(needle, goal, 1 / 60, 0.5) && frames < 400) {
    furthest = Math.min(furthest, needle.angle);
    frames += 1;
  }
  expect(frames).toBeLessThan(200);
  expect(furthest).toBeLessThan(-0.42);
  expect(needle.angle).toBeCloseTo(-0.4);
});
