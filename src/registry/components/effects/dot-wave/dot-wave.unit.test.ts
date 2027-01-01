import { expect, it } from 'vitest';
import { frontAt, LASTS, rimGlow, swell } from './dot-wave.front';

it('begins at the button and leaves the card behind', () => {
  expect(frontAt(0)).toBe(0);
  expect(frontAt(LASTS)).toBeGreaterThan(1);
  expect(frontAt(LASTS * 5)).toBe(frontAt(LASTS));
});

it('makes the dots largest at the front, with a longer tail behind it', () => {
  expect(swell(0)).toBe(1);
  expect(swell(0.2)).toBe(0);
  expect(swell(-0.2)).toBeGreaterThan(0);
  expect(swell(-1)).toBe(0);
});

it('glows at the rim only after the wave, and is out at the end', () => {
  expect(rimGlow(2, -0.1, 0.2)).toBe(0);
  expect(rimGlow(2, 0.1, 0.2)).toBeGreaterThan(0.4);
  expect(rimGlow(40, 0.1, 0.2)).toBe(0);
  expect(rimGlow(2, 0.3, LASTS)).toBe(0);
  expect(swell(1 - frontAt(LASTS))).toBe(0);
});
