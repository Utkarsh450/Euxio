import { expect, it } from 'vitest';
import { entriesFor, tagColors, toggle } from './tag-picker.list';

const options = ['Design', 'Idea'].map((label) => ({ id: label, label, color: 'red' }));
const names = (query: string, canCreate = true) =>
  entriesFor(options, query, canCreate).map((entry) =>
    entry.kind === 'tag' ? entry.tag.label : `+${entry.label}`,
  );

it('finds tags, and offers to create only what does not exist', () => {
  expect(names('')).toEqual(['Design', 'Idea']);
  expect(names('de')).toEqual(['Design', 'Idea', '+de']);
  expect(names(' design ')).toEqual(['Design']);
  expect(names('new', false)).toEqual([]);
});

it('adds at the end and removes from anywhere', () => {
  expect(toggle(['a', 'b'], 'c')).toEqual(['a', 'b', 'c']);
  expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
});

it('mixes its colors with the theme, so any color stays readable', () => {
  expect(tagColors('#f00').color).toContain('var(--card-foreground)');
});
