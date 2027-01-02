import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { SplitBill } from './split-bill.component';

const people = [
  { id: 'ana', name: 'Ana', items: [{ name: 'Soup', price: 8 }] },
  { id: 'ben', name: 'Ben', items: [{ name: 'Pie', price: 11 }] },
];

// jsdom draws nothing, so this is also how it works where the browser cannot.
it('lets everyone pay their part, and counts what is left', async () => {
  const onPaidChange = vi.fn<(paid: readonly string[]) => void>();
  const { container } = render(
    <SplitBill place="Corner" people={people} defaultPrinted onPaidChange={onPaidChange} />,
  );
  expect((await axe.run(container)).violations).toEqual([]);
  expect(screen.getByText('$19.00')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Ana, $8.00, tear off' }));
  expect(screen.getByRole('status')).toHaveTextContent('Ana paid $8.00. $11.00 left.');
  const done = screen.getByRole('button', { name: 'Ana, $8.00, paid' });
  expect(done).toHaveAttribute('aria-disabled', 'true');
  fireEvent.click(done);
  fireEvent.click(screen.getByRole('button', { name: /^Ben/ }));
  expect(screen.getByRole('status')).toHaveTextContent('All paid.');
  expect(onPaidChange.mock.calls).toEqual([[['ana']], [['ana', 'ben']]]);
});
