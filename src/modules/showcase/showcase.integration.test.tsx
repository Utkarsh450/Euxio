import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import { mockScreen } from '@/shared/testing/mock-screen';
import { featuredItems } from './showcase.featured';
import { kindPath, libraryItems } from './showcase.library';
import { Showcase } from './showcase.component';

/** Waits until every demo has been downloaded. */
async function setup() {
  mockScreen(true);
  const view = render(
    <MemoryRouter>
      <Showcase />
    </MemoryRouter>,
  );
  await waitFor(() => expect(view.container.querySelector('[data-loading]')).toBeNull(), {
    timeout: 15_000,
  });
  return view;
}

vi.setConfig({ testTimeout: 25_000 });

describe('Showcase', () => {
  it('shows every favorite, live, and leads to all others', async () => {
    const { container } = await setup();
    const cards = [...container.querySelectorAll('li[id]')].map(({ id }) => id);
    expect(cards).toEqual(featuredItems.map(({ slug }) => slug));
    expect(screen.queryByText(/didn’t load/)).toBeNull();
    const more = screen.getByRole('link', { name: `Browse all ${libraryItems.length} components` });
    expect(more).toHaveAttribute('href', kindPath('all'));
  });

  it('has settings on each card that close again', async () => {
    await setup();
    const button = screen.getByRole('button', { name: 'Peel sticker settings' });
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('heading', { name: 'Peel sticker' }));
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = await setup();
    let violations: unknown[] = [];
    await act(async () => {
      ({ violations } = await axe.run(container));
    });
    expect(violations).toEqual([]);
  });
});
