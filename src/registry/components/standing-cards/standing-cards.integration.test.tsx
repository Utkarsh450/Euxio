import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { StandingCards } from './standing-cards.component';

const cards = ['Red', 'Green'].map((label) => ({ id: label, label, src: `/${label}.webp` }));

it('has a button for every card, and tells which was chosen', async () => {
  const onSelect = vi.fn<(id: string) => void>();
  const { container } = render(
    <StandingCards label="Posters" cards={cards} onSelect={onSelect} className="h-80" />,
  );
  expect(screen.getByRole('region', { name: 'Posters' })).toHaveClass('h-80');
  await userEvent.click(screen.getByRole('button', { name: 'Green' }));
  expect(onSelect).toHaveBeenLastCalledWith('Green');
  screen.getByRole('button', { name: 'Red' }).focus();
  await userEvent.keyboard('{Enter}');
  expect(onSelect).toHaveBeenLastCalledWith('Red');
  expect((await axe.run(container)).violations).toEqual([]);
});
