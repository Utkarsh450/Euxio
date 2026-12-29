import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { DataTable } from './data-table.component';

const people = [
  { id: 'c', name: 'Cleo', age: 40 },
  { id: 'a', name: 'Ada', age: 9 },
  { id: 'b', name: 'Ben', age: 31 },
];
const columns = [
  { id: 'name', label: 'Name', cell: (row: (typeof people)[number]) => row.name },
  {
    id: 'age',
    label: 'Age',
    align: 'end' as const,
    cell: (row: (typeof people)[number]) => row.age,
    sortBy: (row: (typeof people)[number]) => row.age,
  },
];
function App() {
  const [selected, setSelected] = useState<readonly string[]>([]);
  return (
    <DataTable
      label="People"
      columns={columns}
      rows={people}
      nameOf={({ name }) => name}
      selected={selected}
      onSelectedChange={setSelected}
      actions={<button type="button">Archive</button>}
    />
  );
}
const names = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => row.querySelectorAll('td')[1]?.textContent);

describe('DataTable', () => {
  it('sorts up, down and back', async () => {
    render(<App />);
    const sort = screen.getByRole('button', { name: 'Age' });
    await userEvent.click(sort);
    expect(names()).toEqual(['Ada', 'Ben', 'Cleo']);
    expect(screen.getByRole('columnheader', { name: 'Age' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await userEvent.click(sort);
    expect(names()).toEqual(['Cleo', 'Ben', 'Ada']);
    await userEvent.click(sort);
    expect(names()).toEqual(['Cleo', 'Ada', 'Ben']);
    expect(screen.queryByRole('button', { name: 'Name' })).toBeNull();
  });

  it('shows the actions only while something is selected', async () => {
    render(<App />);
    expect(screen.queryByRole('button', { name: 'Archive' })).toBeNull();
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Ada' }));
    expect(screen.getByRole('status')).toHaveTextContent('1 selected');
    const all = screen.getByRole('checkbox', { name: 'Select all rows' });
    expect(all).toBePartiallyChecked();
    await userEvent.click(all);
    expect(screen.getByRole('status')).toHaveTextContent('3 selected');
    await userEvent.click(all);
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Archive' })).toBeNull());
  });

  it('searches, and says when nothing fits', async () => {
    render(<App />);
    await userEvent.type(screen.getByRole('searchbox'), 'be');
    expect(names()).toEqual(['Ben']);
    await userEvent.type(screen.getByRole('searchbox'), 'x');
    expect(screen.getByText('Nothing fits “bex”.')).toBeInTheDocument();
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<App />);
    await userEvent.click(screen.getByRole('checkbox', { name: 'Select Ada' }));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
