import { expect, it } from 'vitest';
import { lineWidths } from './loading-card.lines';

it('ends with a short line, like a paragraph', () => {
  expect(lineWidths(3)).toEqual([100, 92, 58]);
  expect(lineWidths(1)).toEqual([100]);
});

it('handles no lines and odd numbers', () => {
  expect(lineWidths(0)).toEqual([]);
  expect(lineWidths(-2)).toEqual([]);
  expect(lineWidths(2.7)).toHaveLength(2);
});
