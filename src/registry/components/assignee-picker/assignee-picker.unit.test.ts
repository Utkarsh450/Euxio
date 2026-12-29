import { describe, expect, it } from 'vitest';
import { chosenPeople, initials, toggleId } from './assignee-picker.people';

describe('initials', () => {
  it.each([
    ['Mina Okafor', 'MO'],
    ['  mina  ', 'M'],
    ['Ana de la Cruz', 'AC'],
    ['', ''],
  ])('%j -> %j', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});

it('adds people at the end and removes them again', () => {
  expect(toggleId(['a'], 'b')).toEqual(['a', 'b']);
  expect(toggleId(['a', 'b'], 'a')).toEqual(['b']);
});

it('keeps the order of choosing and skips people who no longer exist', () => {
  const people = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
  ];
  expect(chosenPeople(people, ['b', 'gone', 'a']).map(({ id }) => id)).toEqual(['b', 'a']);
});
