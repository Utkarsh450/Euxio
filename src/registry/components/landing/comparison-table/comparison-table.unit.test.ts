import { expect, it } from 'vitest';
import { differing } from './comparison-table.rows';

it('keeps the rows in which someone is different, and takes a missing value for a no', () => {
  const columns = [
    { id: 'a', name: 'A' },
    { id: 'b', name: 'B' },
  ];
  const rows = [
    { id: 'same', label: '', values: { a: true, b: true } },
    { id: 'none', label: '', values: { a: false } },
    { id: 'other', label: '', values: { a: true, b: false } },
    { id: 'words', label: '', values: { a: '2 min', b: '14 h' } },
  ];
  expect(differing(rows, columns).map(({ id }) => id)).toEqual(['other', 'words']);
});
