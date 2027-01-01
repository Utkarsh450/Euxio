import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ComparisonTable } from './comparison-table.component';

const columns = [
  { id: 'us', name: 'Us' },
  { id: 'shop', name: 'Shop' },
  { id: 'self', name: 'Yourself' },
];
const rows = [
  { id: 'fresh', label: 'Fresh', values: { us: true, shop: false, self: '14 h' } },
  { id: 'eat', label: 'Edible', values: { us: true, shop: true, self: true } },
];

it('is a table that says yes and no in words', async () => {
  const { container } = render(<ComparisonTable caption="Bread" columns={columns} rows={rows} />);
  expect(screen.getByRole('table', { name: 'Bread' })).toBeInTheDocument();
  expect(screen.getByRole('row', { name: 'Fresh Yes No 14 h' })).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});

const head = (name: string) => screen.getByRole('columnheader', { name });

it('hides all others but the picked one where it is narrow', async () => {
  render(<ComparisonTable caption="Bread" columns={columns} rows={rows} />);
  expect(head('Yourself')).toHaveClass('hidden');
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Compare with' }), 'Yourself');
  expect(head('Yourself')).not.toHaveClass('hidden');
  expect(head('Shop')).toHaveClass('hidden');
  expect(head('Us')).not.toHaveClass('hidden');
});

it('can show only the differences', () => {
  render(<ComparisonTable caption="Bread" columns={columns} rows={rows} onlyDifferences />);
  expect(screen.queryByRole('rowheader', { name: 'Edible' })).toBeNull();
});
