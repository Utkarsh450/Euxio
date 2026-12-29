import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { onStep } from './pixel-mark.clock';
import { PixelMark } from './pixel-mark.component';

afterEach(() => vi.useRealTimers());

it('runs one clock for all, and stops it with the last one', () => {
  vi.useFakeTimers();
  const one = vi.fn<(step: number) => void>();
  const two = vi.fn<(step: number) => void>();
  const ends = [onStep(one), onStep(two)];
  expect(vi.getTimerCount()).toBe(1);
  vi.advanceTimersByTime(100);
  expect(one.mock.calls).toEqual(two.mock.calls);
  for (const end of ends) end();
  expect(vi.getTimerCount()).toBe(0);
});

it('keeps its pixels when the activity changes, and is silent for screen readers', () => {
  const { container, rerender } = render(<PixelMark activity="thinking" className="size-8" />);
  const display = container.querySelector('svg');
  const first = display?.firstChild;
  expect(display).toHaveClass('size-8');
  expect(display).toHaveAttribute('aria-hidden', 'true');
  rerender(<PixelMark activity="done" />);
  expect(container.querySelector('svg')?.firstChild).toBe(first);
});
