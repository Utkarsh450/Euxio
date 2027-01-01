import { expect, it } from 'vitest';
import { distanceOf } from './trip-widget.logic';

it.each([
  [450, '450', 'm'],
  [999, '999', 'm'],
  [1000, '1.0', 'km'],
  [5640, '5.6', 'km'],
])('writes %i meters as %s %s', (meters, text, unit) => {
  expect(distanceOf(meters)).toEqual({ text, unit });
});
