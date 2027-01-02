import { fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { RouteCard } from './route-card.component';

const legs = [
  { to: [0, 200], street: 'Harbour Street' },
  { to: [150, 200], street: 'Mill Lane' },
] as const;

it('says the turn once, and can be ended', async () => {
  const onEnd = vi.fn<() => void>();
  const shared = { start: [0, 0], legs, minutes: 4, arrival: '14:32', onEnd } as const;
  const { container, rerender } = render(<RouteCard {...shared} travelled={60} />);
  expect((await axe.run(container)).violations).toEqual([]);
  expect(screen.getByRole('status')).toHaveTextContent('Turn right, Mill Lane');
  rerender(<RouteCard {...shared} travelled={260} />);
  expect(screen.getByRole('status')).toHaveTextContent('You arrive, Mill Lane');
  fireEvent.click(screen.getByRole('button', { name: 'End' }));
  expect(onEnd).toHaveBeenCalledOnce();
});
