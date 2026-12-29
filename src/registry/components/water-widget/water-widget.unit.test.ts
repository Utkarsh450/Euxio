import { expect, it } from 'vitest';
import { liters, surfaceOf, wavePath } from './water-widget.logic';

it('rises with every glass, and keeps the waves in sight', () => {
  expect(surfaceOf(0, 2000)).toBe(92);
  expect(surfaceOf(1000, 2000)).toBe(52);
  expect(surfaceOf(9000, 2000)).toBe(12);
});

it('repeats the wave, so it has no seam', () => {
  expect(wavePath(8).match(/q25,-8 50,0 t50,0/g)).toHaveLength(2);
  expect(liters(1250)).toMatch(/^1\.[23]$/);
});
