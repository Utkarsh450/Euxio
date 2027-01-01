import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { inGroup, showcaseItems, type Group } from '@/modules/library/showcase';
import { Library } from './library.component';

const count = (group: Group) => inGroup(showcaseItems, group).length;

it('counts the real components and links to the demo and the prices', async () => {
  const { container } = render(<Library />, { wrapper: MemoryRouter });
  expect(screen.getByText(String(showcaseItems.length))).toBeInTheDocument();
  expect(
    screen.getByText(
      `${count('components')} components, ${count('blocks')} blocks and ${count('widgets')} widgets`,
      { exact: false },
    ),
  ).toBeVisible();
  expect(screen.getByRole('link', { name: /card stack/i })).toHaveAttribute(
    'href',
    '/components/card-stack',
  );
  expect(screen.getByRole('link', { name: 'See pricing' })).toHaveAttribute('href', '/pricing');
  expect((await axe.run(container)).violations).toEqual([]);
});
