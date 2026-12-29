import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomeHero } from './home-hero.component';

describe('HomeHero', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['2026-12-26', 'winter', 'Pause snow'],
    ['2027-04-10', 'spring', 'Pause petals'],
    ['2026-07-01', 'summer', undefined],
    ['2026-10-10', 'autumn', 'Pause leaves'],
  ])('on %s shows only %s', async (date, season, pause) => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(date) });
    const { container } = render(<HomeHero />, { wrapper: MemoryRouter });
    await waitFor(() => expect(container.querySelectorAll('canvas')).toHaveLength(1));
    expect(container.querySelector('canvas')?.closest('[data-effect]')).toHaveAttribute(
      'data-effect',
      season,
    );
    // The dots of summer only move with the pointer, so they need no pause button.
    const buttons = screen.queryAllByRole('button', { name: /^Pause/ });
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual(
      pause ? [pause] : [],
    );
  });

  it('has one main heading and leads to the components', () => {
    render(<HomeHero />, { wrapper: MemoryRouter });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Browse components' })).toHaveAttribute(
      'href',
      '/components',
    );
  });

  it('leads to the code on GitHub', () => {
    render(<HomeHero />, { wrapper: MemoryRouter });
    expect(screen.getByRole('link', { name: /^Star on GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/Utkarsh450/Euxio',
    );
  });

  it('lets people pause and play the snow', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-12-26') });
    render(<HomeHero />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole('button', { name: 'Pause snow' }));
    await userEvent.click(screen.getByRole('button', { name: 'Play snow' }));
    expect(screen.getByRole('button', { name: 'Pause snow' })).toBeVisible();
  });

  it('draws the background again when the browser drops it', async () => {
    const { container } = render(<HomeHero />, { wrapper: MemoryRouter });
    const canvas = () => container.querySelector('canvas');
    await waitFor(() => expect(canvas()).not.toBeNull());
    const first = canvas();
    act(() => {
      first?.dispatchEvent(new Event('webglcontextlost'));
    });
    expect(canvas()).not.toBeNull();
    expect(canvas()).not.toBe(first);
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<HomeHero />, { wrapper: MemoryRouter });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
