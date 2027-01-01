import { expect, it } from 'vitest';
import { clock, dotsAt, restless, shapeAt, wordsIn } from './voice-field.hill';

it('is highest in the middle and flat at both ends', () => {
  expect(shapeAt(0.5)).toBe(1);
  expect(shapeAt(0.02)).toBeLessThan(0.01);
  for (let column = 0; column < 300; column += 1) {
    expect(restless(column, column * 0.31)).toBeGreaterThanOrEqual(0);
    expect(restless(column, column * 0.31)).toBeLessThanOrEqual(1);
  }
});

it('grows with the voice, never out of the field, and leaves a thin line in silence', () => {
  expect(dotsAt(25, 50, 0, 0, 20)).toBeGreaterThan(0);
  expect(dotsAt(25, 50, 1, 0, 20)).toBeGreaterThan(dotsAt(25, 50, 0.2, 0, 20));
  expect(dotsAt(25, 50, 9, 0, 20)).toBe(20);
  expect(dotsAt(0, 50, 1, 0, 20)).toBe(0);
});

it('reads words and time', () => {
  expect(wordsIn('  call  the bakery ')).toEqual(['call', 'the', 'bakery']);
  expect(clock(65)).toBe('1:05');
});
