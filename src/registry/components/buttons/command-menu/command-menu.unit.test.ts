import { expect, it } from 'vitest';
import { rank, searchGroups } from './command-menu.search';

const item = (label: string, keywords?: string) => ({
  id: label,
  label,
  ...(keywords && { keywords }),
});

it('puts the closest words first', () => {
  expect(rank(item('New project'), 'new')).toBe(0);
  expect(rank(item('New project'), ' Proj ')).toBe(1);
  expect(rank(item('New project'), 'ject')).toBe(2);
  expect(rank(item('Dark mode', 'theme night'), 'night')).toBe(3);
  expect(rank(item('New project'), 'np')).toBe(4);
  expect(rank(item('New project'), 'pn')).toBeNull();
});

it('keeps the groups, drops empty ones and moves the best group up', () => {
  const groups = [
    { label: 'Go to', items: [item('Settings'), item('Open set list')] },
    { label: 'Create', items: [item('Page')] },
    { label: 'Actions', items: [item('Reset'), item('Set a reminder')] },
  ];
  expect(searchGroups(groups, '')).toEqual(groups);
  const found = searchGroups(groups, 'set a');
  expect(found.map(({ label }) => label)).toEqual(['Actions']);
  expect(searchGroups(groups, 'set').map(({ items }) => items.map(({ label }) => label))).toEqual([
    ['Settings', 'Open set list'],
    ['Set a reminder', 'Reset'],
  ]);
  expect(searchGroups(groups, 'zzz')).toEqual([]);
});
