import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useNow } from './widget-now.hook';
import { Widget } from './widget.component';

function Seconds() {
  return <p>{useNow()}</p>;
}

afterEach(() => {
  vi.useRealTimers();
});

it('keeps your classes and names the widget', () => {
  render(
    <Widget tone="paper" aria-label="Battery" className="p-9">
      82%
    </Widget>,
  );
  expect(screen.getByRole('article', { name: 'Battery' })).toHaveClass('bg-white', 'p-9');
});

it('moves on with every full second, and stops when it is gone', () => {
  vi.useFakeTimers({ now: 5400 });
  const { unmount } = render(<Seconds />);
  expect(screen.getByText('5000')).toBeInTheDocument();
  act(() => {
    vi.advanceTimersByTime(700);
  });
  expect(screen.getByText('6000')).toBeInTheDocument();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
