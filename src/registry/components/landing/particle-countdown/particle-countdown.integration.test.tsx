import { act, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, expect, it, vi } from 'vitest';
import { ParticleCountdown } from './particle-countdown.component';

afterEach(() => vi.useRealTimers());

it('says what is left in words, and tells you once when it ends', async () => {
  vi.useFakeTimers({ now: new Date('2027-01-01T00:00:00Z') });
  const onEnd = vi.fn<() => void>();
  render(<ParticleCountdown label="Launch" to={new Date('2027-01-01T00:00:03Z')} onEnd={onEnd} />);
  expect(screen.getByRole('timer', { name: 'Launch' })).toHaveTextContent('1 minute left');
  await act(() => vi.advanceTimersByTimeAsync(3200));
  expect(screen.getByRole('timer')).toHaveTextContent('now');
  await act(() => vi.advanceTimersByTimeAsync(5000));
  expect(onEnd).toHaveBeenCalledOnce();
});

it('has no accessibility violations', async () => {
  const { container } = render(<ParticleCountdown to={new Date(Date.now() + 90_000_000)} />);
  expect((await axe.run(container)).violations).toEqual([]);
});
