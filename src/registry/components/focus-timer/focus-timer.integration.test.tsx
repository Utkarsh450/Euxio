import { act, fireEvent, render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FocusTimer } from './focus-timer.component';
import type { FocusTimerProps } from './focus-timer.types';

const button = (name: string) => screen.getByRole('button', { name });
const pass = (time: number) => {
  act(() => {
    vi.advanceTimersByTime(time);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

it('runs, rests and goes on where it was', () => {
  render(<FocusTimer label="Focus" minutes={2} />);
  expect(screen.getByText('2:00')).toBeInTheDocument();
  fireEvent.click(button('Start'));
  pass(10_000);
  expect(screen.getByText('1:50')).toBeInTheDocument();
  fireEvent.click(button('Pause'));
  pass(60_000);
  expect(screen.getByText('1:50')).toBeInTheDocument();
  fireEvent.click(button('Start'));
  pass(5000);
  expect(screen.getByText('1:45')).toBeInTheDocument();
});

it('tells when it is over, and starts again from the top', () => {
  const onDone = vi.fn<NonNullable<FocusTimerProps['onDone']>>();
  render(<FocusTimer label="Focus" minutes={1} onDone={onDone} />);
  fireEvent.click(button('Start'));
  pass(61_000);
  expect(onDone).toHaveBeenCalledExactlyOnceWith('finished');
  expect(button('Start')).toBeInTheDocument();
  fireEvent.click(button('Skip'));
  expect(onDone).toHaveBeenLastCalledWith('skipped');
});

it('has no automatic accessibility violations', async () => {
  vi.useRealTimers();
  const { container } = render(<FocusTimer label="Focus" minutes={2} />);
  expect((await axe.run(container)).violations).toEqual([]);
});
