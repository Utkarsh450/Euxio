import { expect, it } from 'vitest';
import { accentAt, cellsOf } from './battery-widget.logic';

it('fills the cells one after another', () => {
  expect(cellsOf(50, 5)).toEqual([1, 1, 0.5, 0, 0]);
  expect(cellsOf(140, 2)).toEqual([1, 1]);
  expect(cellsOf(-3, 2)).toEqual([0, 0]);
});

it('turns red when it is nearly empty, unless it charges', () => {
  expect(accentAt(12, false)).toBe('red');
  expect(accentAt(12, true)).toBe('green');
  expect(accentAt(70, false)).toBe('orange');
});
