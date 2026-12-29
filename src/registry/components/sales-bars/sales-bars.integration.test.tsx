import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { SalesBars } from './sales-bars.component';

it('shows the total, and one hour while you point at it', async () => {
  const { container } = render(
    <SalesBars
      label="Sales"
      goal={5000}
      hours={[
        { id: 'a', label: '8', value: 100 },
        { id: 'b', label: '9', value: 1200 },
      ]}
    />,
  );
  expect(screen.getByText('$1,300')).toBeInTheDocument();
  const [, nine] = screen.getAllByRole('listitem');
  if (!nine) throw new Error('No bar');
  fireEvent.pointerEnter(nine);
  expect(screen.getByText('At 9')).toBeInTheDocument();
  fireEvent.pointerLeave(screen.getByRole('list'));
  expect(screen.getByText('$1,300')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
