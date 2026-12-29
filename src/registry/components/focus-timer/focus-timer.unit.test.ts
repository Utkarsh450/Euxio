import { expect, it } from 'vitest';
import { isRunning, leftAt, toggled } from './focus-timer.logic';

it('keeps what is left while it rests, and ends later by that time', () => {
  const running = toggled({ left: 5000 }, 1000);
  expect(running).toEqual({ endsAt: 6000 });
  const paused = toggled(running, 3000);
  expect(paused).toEqual({ left: 3000 });
  expect(isRunning(paused)).toBe(false);
  expect(toggled(paused, 90_000)).toEqual({ endsAt: 93_000 });
});

it('never goes below zero, also after a long sleep', () => {
  expect(leftAt({ endsAt: 10 }, 999_999)).toBe(0);
});
