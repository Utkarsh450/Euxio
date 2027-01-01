import { act, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { WorldTime } from './world-time.component';

afterEach(() => {
  vi.useRealTimers();
});

it('shows the date and time there, minute by minute', () => {
  vi.useFakeTimers({ now: Date.UTC(2027, 0, 14, 20, 59, 58) });
  render(<WorldTime city="Tokyo" timeZone="Asia/Tokyo" />);
  const widget = screen.getByRole('article', { name: 'Time in Tokyo' });
  expect(widget).toHaveTextContent('Fri, Jan 15');
  expect(widget).toHaveTextContent('05:59');
  act(() => {
    vi.advanceTimersByTime(2500);
  });
  expect(widget).toHaveTextContent('06:00');
});

it('has no automatic accessibility violations', async () => {
  const { container } = render(<WorldTime city="Tokyo" timeZone="Asia/Tokyo" />);
  expect((await axe.run(container)).violations).toEqual([]);
});
