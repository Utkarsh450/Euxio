import { expect, it } from 'vitest';
import { ballOf, lettersOf, shareOut } from './glyph-sphere.places';

it('spreads the letters evenly on a ball', () => {
  const places = ballOf(500);
  const spots = Array.from({ length: 500 }, (_, i) => places.slice(i * 3, i * 3 + 3));
  let middle = [0, 0, 0];
  for (const spot of spots) {
    expect(Math.hypot(...spot)).toBeCloseTo(1);
    middle = middle.map((one, i) => one + (spot[i] ?? 0) / 500);
  }
  expect(Math.hypot(...middle)).toBeLessThan(0.01);
});

it('takes every letter once, in any script, and always has one', () => {
  expect(lettersOf('a b a\nc')).toEqual(['a', 'b', 'c']);
  expect(lettersOf('नमन')).toEqual(['न', 'म']);
  expect(lettersOf('  ')).toEqual(['•']);
  expect(
    lettersOf(String.fromCodePoint(...Array.from({ length: 90 }, (_, i) => 200 + i))),
  ).toHaveLength(64);
});

it('leaves no spot of a word empty when there are enough letters', () => {
  const spots = Array.from({ length: 60 }, (_, i) => ({ x: i, y: -i }));
  const many = shareOut(spots, 100);
  expect(new Set(Array.from({ length: 100 }, (_, i) => many[i * 2])).size).toBe(60);
  const few = shareOut(spots, 20);
  expect(new Set(Array.from({ length: 20 }, (_, i) => few[i * 2])).size).toBe(20);
  expect(shareOut([], 3)).toEqual(new Float32Array(6));
});
