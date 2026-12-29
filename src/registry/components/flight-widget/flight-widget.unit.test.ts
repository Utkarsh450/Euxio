import { expect, it } from 'vitest';
import { arrivalText } from './flight-widget.logic';

it.each([
  [0, '7 h 25 min'],
  [0.9, '45 min'],
  [1, 'Landed'],
  [4, 'Landed'],
])('at %d says %s', (progress, text) => {
  expect(arrivalText(progress, 445)).toBe(text);
});
