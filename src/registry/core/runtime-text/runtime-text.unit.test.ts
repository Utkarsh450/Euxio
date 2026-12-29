import { expect, it } from 'vitest';
import { runtimeText } from './runtime-text';

it.each([
  [-3, '0 s'],
  [5.9, '5 s'],
  [125, '2 min 5 s'],
  [3780, '1 h 3 min'],
])('writes %d seconds as %s', (seconds, text) => {
  expect(runtimeText(seconds)).toBe(text);
});
