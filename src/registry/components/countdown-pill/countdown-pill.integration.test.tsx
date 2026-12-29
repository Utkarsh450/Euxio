import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { CountdownPill } from './countdown-pill.component';

afterEach(() => {
  vi.useRealTimers();
});

it('counts down to the start', () => {
  vi.useFakeTimers({ now: 10_000 });
  render(<CountdownPill title="Standup" startsAt={13_000} onJoin={vi.fn<() => void>()} />);
  expect(screen.getByText('0:03')).toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(3000);
  });
  expect(screen.getByText('Started')).toBeInTheDocument();
});

it('lets people join, and is accessible', async () => {
  const onJoin = vi.fn<() => void>();
  const { container } = render(
    <CountdownPill title="Standup" startsAt={Date.now() + 90_000} onJoin={onJoin} />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Join' }));
  expect(onJoin).toHaveBeenCalledOnce();
  expect((await axe.run(container)).violations).toEqual([]);
});
