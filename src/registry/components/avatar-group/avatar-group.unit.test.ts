import { describe, expect, it } from 'vitest';
import { FACE, initialsOf, middleOf, OVERLAP, placeFor, splitPeople } from './avatar-group.places';

describe('splitPeople', () => {
  it('turns the rest into a number, but never into a lonely +1', () => {
    expect(splitPeople([1, 2, 3, 4, 5, 6], 4)).toEqual({ shown: [1, 2, 3, 4], rest: 2 });
    expect(splitPeople([1, 2, 3, 4, 5], 4)).toEqual({ shown: [1, 2, 3, 4, 5], rest: 0 });
    expect(splitPeople([1, 2], 4)).toEqual({ shown: [1, 2], rest: 0 });
    expect(splitPeople([], 4)).toEqual({ shown: [], rest: 0 });
  });
});

describe('placeFor', () => {
  it('moves the others aside and lifts the pointed face', () => {
    expect(placeFor(1, null)).toEqual({ x: 0, y: 0, scale: 1 });
    expect(placeFor(0, 1).x).toBeLessThan(0);
    expect(placeFor(2, 1).x).toBeGreaterThan(0);
    expect(placeFor(1, 1).y).toBeLessThan(0);
  });
});

it('finds the middle of each face', () => {
  expect(middleOf(0)).toBe(FACE / 2);
  expect(middleOf(2) - middleOf(1)).toBe(FACE - OVERLAP);
});

it('makes initials from any name', () => {
  expect(initialsOf('mina okafor')).toBe('MO');
  expect(initialsOf('Ana Maria de Souza')).toBe('AS');
  expect(initialsOf('Cher')).toBe('C');
  expect(initialsOf('  ')).toBe('');
});
