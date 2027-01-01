import { expect, it } from 'vitest';
import { danceOf, partOf } from './now-playing.logic';

it('stays inside the song', () => {
  expect(partOf(50, 200)).toBe(0.25);
  expect(partOf(500, 200)).toBe(1);
  expect(partOf(5, 0)).toBe(0);
});

it('lets the bars dance at different speeds', () => {
  const speeds = [0, 1, 2, 3, 4].map((bar) => danceOf(bar).transition.duration);
  expect(new Set(speeds).size).toBe(5);
});
