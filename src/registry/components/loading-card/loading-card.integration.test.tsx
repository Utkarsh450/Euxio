import { act, render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoadingCard } from './loading-card.component';
import { PATIENCE } from './loading-card.hook';

const card = (loading: boolean) => (
  <LoadingCard loading={loading} aria-label="Trip">
    <button type="button">Open</button>
  </LoadingCard>
);
const content = () => screen.getByText('Open').closest('[inert]');

describe('LoadingCard', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('only speaks up when loading takes a while', () => {
    vi.useFakeTimers();
    render(card(true));
    expect(screen.getByRole('article')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    act(() => {
      vi.advanceTimersByTime(PATIENCE);
    });
    expect(screen.getByRole('status')).toHaveTextContent('Loading');
  });

  it('swaps the placeholder for the content, and back', async () => {
    const { container, rerender } = render(card(true));
    expect(content()).not.toBeNull();
    rerender(card(false));
    expect(content()).toBeNull();
    await waitFor(() => expect(container.querySelector('[data-placeholder]')).toBeNull());
    rerender(card(true));
    expect(container.querySelector('[data-placeholder]')).not.toBeNull();
  });

  it.each([true, false])('has no accessibility violations with loading %s', async (loading) => {
    const { container } = render(card(loading));
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
