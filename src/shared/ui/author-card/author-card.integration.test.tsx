import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { AuthorCard } from './author-card.component';

const ada = { name: 'Ada Byron', role: 'Engineer', portfolio: 'https://ada.test' };

it('names the author, and what they do leads to their work', async () => {
  const { container } = render(<AuthorCard {...ada} photo="/ada.webp" />);
  expect(screen.getByRole('region', { name: 'Made by Ada Byron' })).toBeInTheDocument();
  expect(container.querySelector('img')).toHaveAttribute('src', '/ada.webp');
  const link = screen.getByRole('link', { name: 'Engineer, portfolio (opens in a new tab)' });
  expect(link).toHaveAttribute('href', 'https://ada.test');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('shows the initials without a picture', () => {
  const { container } = render(<AuthorCard {...ada} photo={null} />);
  expect(screen.getByText('AB')).toBeInTheDocument();
  expect(container.querySelector('img')).toBeNull();
});
