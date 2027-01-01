import { act, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { ClockWidget } from './clock-widget.component';

afterEach(() => {
  vi.useRealTimers();
});

it('tells the time in words, and moves on', () => {
  vi.useFakeTimers({ now: Date.UTC(2027, 0, 14, 9, 5, 58) });
  render(<ClockWidget timeZone="UTC" city="Reykjavik" />);
  expect(screen.getByRole('article', { name: 'Clock, Reykjavik' })).toBeInTheDocument();
  expect(screen.getByText('09:05')).toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(3000);
  });
  expect(screen.getByText('09:06')).toBeInTheDocument();
});

it('has no automatic accessibility violations', async () => {
  const { container } = render(<ClockWidget />);
  expect((await axe.run(container)).violations).toEqual([]);
});
