import { expect, it } from 'vitest';
import { findRows, nextSort, sortRows, toggleAll } from './data-table.rows';

const rows = [
  { id: 'a', name: 'Item 10', price: 5 },
  { id: 'b', name: 'item 2', price: 30 },
  { id: 'c', name: 'Other', price: 5 },
];
type Row = (typeof rows)[number];
const columns = [
  { id: 'name', label: 'Name', cell: () => null, sortBy: (row: Row) => row.name },
  { id: 'price', label: 'Price', cell: () => null, sortBy: (row: Row) => row.price },
  { id: 'note', label: 'Note', cell: () => null },
];
const order = (column: string, direction: 'ascending' | 'descending') =>
  sortRows(rows, columns, { column, direction })
    .map(({ id }) => id)
    .join('');

it('sorts numbers as numbers and names as people read them', () => {
  expect(order('name', 'ascending')).toBe('bac');
  expect(order('price', 'descending')).toBe('bac');
  // Equal rows keep their order.
  expect(order('price', 'ascending')).toBe('acb');
  expect(order('note', 'ascending')).toBe('abc');
  expect(sortRows(rows, columns, null)).toBe(rows);
});

it('goes up, down and back to the start', () => {
  const up = nextSort(null, 'name');
  expect(up?.direction).toBe('ascending');
  const down = nextSort(up, 'name');
  expect(down?.direction).toBe('descending');
  expect(nextSort(down, 'name')).toBeNull();
  expect(nextSort(down, 'price')).toEqual({ column: 'price', direction: 'ascending' });
});

it('finds rows by name', () => {
  expect(findRows(rows, ({ name }) => name, ' ITEM ')).toHaveLength(2);
  expect(findRows(rows, ({ name }) => name, '')).toBe(rows);
});

it('selects what you see and leaves the rest alone', () => {
  expect(toggleAll(['x', 'a'], ['a', 'b'])).toEqual(['x', 'a', 'b']);
  expect(toggleAll(['x', 'a', 'b'], ['a', 'b'])).toEqual(['x']);
});
