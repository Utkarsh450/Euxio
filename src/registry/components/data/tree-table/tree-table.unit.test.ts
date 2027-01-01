import { describe, expect, it } from 'vitest';
import { moveForKey, visibleLines, type Branch } from './tree-table.rows';
import type { TreeRow } from './tree-table.types';

const rows: readonly TreeRow[] = [
  { id: 'a', name: 'A', children: [{ id: 'a1', name: 'A1' }] },
  { id: 'b', name: 'B', children: 'later' },
  { id: 'c', name: 'C', children: [] },
];
const state = (open: string[], branches: [string, Branch][] = []) => ({
  open: new Set(open),
  branches: new Map(branches),
});
const keys = (open: string[], branches?: [string, Branch][]) =>
  visibleLines(rows, state(open, branches)).map(({ key }) => key);

describe('visibleLines', () => {
  it('shows only what is inside open rows', () => {
    expect(keys([])).toEqual(['a', 'b', 'c']);
    expect(keys(['a'])).toEqual(['a', 'a1', 'b', 'c']);
  });

  it('knows depth and place, and that an empty row cannot open', () => {
    const lines = visibleLines(rows, state(['a', 'c']));
    expect(lines[1]).toMatchObject({ level: 2, parent: 'a', position: 1, size: 1, open: null });
    expect(lines.at(-1)).toMatchObject({ key: 'c', open: null });
  });

  it('follows a row that loads later through all its states', () => {
    const loading = visibleLines(rows, state(['b'], [['b', { status: 'pending' }]]));
    expect(loading[1]).toMatchObject({ key: 'b', loading: true });
    expect(keys(['b'], [['b', { status: 'error', message: 'No' }]])).toContain('b/problem');
    const ready: Branch = { status: 'ready', rows: [{ id: 'b1', name: 'B1' }] };
    expect(keys(['b'], [['b', ready]])).toEqual(['a', 'b', 'b1', 'c']);
    expect(keys([], [['b', ready]])).toEqual(['a', 'b', 'c']);
  });
});

describe('moveForKey', () => {
  const lines = visibleLines(rows, state(['a']));
  it.each([
    ['ArrowDown', 0, { type: 'focus', key: 'a1' }],
    ['ArrowUp', 0, null],
    ['ArrowDown', 3, null],
    ['End', 0, { type: 'focus', key: 'c' }],
    ['ArrowRight', 0, { type: 'focus', key: 'a1' }],
    ['ArrowRight', 2, { type: 'toggle' }],
    ['ArrowRight', 1, null],
    ['ArrowLeft', 0, { type: 'toggle' }],
    ['ArrowLeft', 1, { type: 'focus', key: 'a' }],
    ['ArrowLeft', 2, null],
    ['Enter', 2, { type: 'toggle' }],
    ['Enter', 1, null],
    ['x', 0, null],
  ])('%s on line %i', (key, now, move) => {
    expect(moveForKey(lines, now, key)).toEqual(move);
  });
});
