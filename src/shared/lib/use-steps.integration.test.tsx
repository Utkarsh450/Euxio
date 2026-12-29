import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useSteps } from './use-steps';

const durations = [100, 200, 300];
let show: (isIntersecting: boolean) => void;

function Steps() {
  const { ref, step } = useSteps<HTMLParagraphElement>(durations, 2);
  return <p ref={ref}>step {step}</p>;
}

const pass = (time: number) =>
  act(() => {
    vi.advanceTimersByTime(time);
  });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(report: (entries: { isIntersecting: boolean }[]) => void) {
        show = (isIntersecting) => act(() => report([{ isIntersecting }]));
      }
      observe() {}
      disconnect() {}
    },
  );
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('waits off screen, then goes round, and rests when it leaves', () => {
  render(<Steps />);
  pass(1000);
  expect(screen.getByText('step 0')).toBeVisible();
  show(true);
  pass(100);
  expect(screen.getByText('step 1')).toBeVisible();
  pass(200);
  pass(300);
  expect(screen.getByText('step 0')).toBeVisible();
  show(false);
  pass(1000);
  expect(screen.getByText('step 0')).toBeVisible();
});
