import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { StatPill } from './stat-pill.component';

it('names the number and rolls to a new one', async () => {
  const pill = { icon: <svg />, label: 'Likes', accent: 'red' } as const;
  const { container, rerender } = render(<StatPill {...pill} value={9} />);
  expect(screen.getByRole('article', { name: 'Likes' })).toBeInTheDocument();
  rerender(<StatPill {...pill} value={1200} format={(value) => value.toLocaleString('en-US')} />);
  expect(screen.getByText('1,200')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
