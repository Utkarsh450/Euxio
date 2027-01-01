/** A timer is a moment to end at while it runs, and an amount that is left while it rests. */
export type Timer = { endsAt: number } | { left: number };

export const isRunning = (timer: Timer): timer is { endsAt: number } => 'endsAt' in timer;

/** Milliseconds until the end. It is right even after the computer was asleep. */
export const leftAt = (timer: Timer, now: number) =>
  Math.max(0, isRunning(timer) ? timer.endsAt - now : timer.left);

export const toggled = (timer: Timer, now: number): Timer =>
  isRunning(timer) ? { left: leftAt(timer, now) } : { endsAt: now + timer.left };
