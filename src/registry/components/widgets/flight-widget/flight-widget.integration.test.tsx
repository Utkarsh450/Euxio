import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { FlightWidget } from './flight-widget.component';

it('names the cities and says when it lands', async () => {
  const flight = {
    from: { code: 'JFK', city: 'New York', time: '09:15' },
    to: { code: 'CDG', city: 'Paris', time: '21:40' },
    minutes: 100,
  };
  const { container, rerender } = render(<FlightWidget {...flight} progress={0.5} />);
  expect(screen.getByRole('article', { name: 'Flight from New York to Paris' })).toHaveTextContent(
    '50 min',
  );
  rerender(<FlightWidget {...flight} progress={1} />);
  expect(screen.getByText('Landed')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
