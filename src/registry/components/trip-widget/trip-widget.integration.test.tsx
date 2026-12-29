import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { TripWidget } from './trip-widget.component';

it('shows how far it is, and the facts below', async () => {
  const { container } = render(
    <TripWidget
      label="Run"
      distance={4000}
      total={8000}
      facts={[{ label: 'Duration', value: '31:04' }]}
    />,
  );
  expect(screen.getByRole('article', { name: 'Run' })).toHaveTextContent('km50%');
  expect(screen.getByText('4.0')).toBeInTheDocument();
  expect(screen.getByRole('definition')).toHaveTextContent('31:04');
  expect((await axe.run(container)).violations).toEqual([]);
});
