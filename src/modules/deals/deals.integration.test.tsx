import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { Deals } from './deals.component';
import { deals } from './deals.content';

const show = (list = deals) =>
  render(
    <MemoryRouter>
      <Deals deals={list} />
    </MemoryRouter>,
  );

it('shows what is on offer and where it leads', async () => {
  const { container } = show();
  expect(screen.getByRole('region', { name: 'Current deals' })).toHaveTextContent('$0');
  expect(screen.getByRole('link', { name: 'See pricing' })).toHaveAttribute('href', '/pricing');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('says when a deal ends, and leaves when it is over', () => {
  const [first] = deals;
  if (!first) throw new Error('No deal');
  const { unmount } = show([{ ...first, until: '2999-01-31' }]);
  expect(screen.getByText('Until January 31')).toBeVisible();
  unmount();
  const { container } = show([{ ...first, until: '2020-01-31' }]);
  expect(container).toBeEmptyDOMElement();
});
