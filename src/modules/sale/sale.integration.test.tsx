import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { beforeEach, expect, it } from 'vitest';
import type { Sale } from './sale.types';
import { closedSaleScript, SaleStrip } from '.';

const open = (sale?: Sale | null) =>
  render(
    <MemoryRouter>
      <SaleStrip {...(sale !== undefined && { sale })} />
      <main id="main" tabIndex={-1} />
    </MemoryRouter>,
  );
const runScript = () => {
  delete document.documentElement.dataset['saleClosed'];
  const script = document.createElement('script');
  script.textContent = closedSaleScript;
  document.head.append(script);
  script.remove();
  return 'saleClosed' in document.documentElement.dataset;
};

beforeEach(() => {
  window.localStorage.clear();
  delete document.documentElement.dataset['saleClosed'];
  document.documentElement.dataset['season'] = 'winter';
});

it('announces the sale and leads to the prices', async () => {
  const { container } = open();
  expect(screen.getByRole('complementary', { name: 'Sale' })).toHaveTextContent('going live soon');
  expect(screen.getByRole('link', { name: 'See pricing' })).toHaveAttribute('href', '/pricing');
  expect((await axe.run(container)).violations).toEqual([]);
});

it('stays closed on the next visit, and gives the keyboard back to the page', async () => {
  open();
  expect(runScript()).toBe(false);
  await userEvent.click(screen.getByRole('button', { name: 'Close sale message' }));
  expect(document.documentElement).toHaveAttribute('data-sale-closed');
  expect(screen.getByRole('main')).toHaveFocus();
  expect(runScript()).toBe(true);
});

it('comes back in the next season', async () => {
  open();
  await userEvent.click(screen.getByRole('button', { name: 'Close sale message' }));
  document.documentElement.dataset['season'] = 'spring';
  expect(runScript()).toBe(false);
});

it('is not there without a sale', () => {
  open(null);
  expect(screen.queryByRole('complementary')).toBeNull();
});
