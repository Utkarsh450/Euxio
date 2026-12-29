import { useEffect, useEffectEvent, useState } from 'react';
import { isRunning, leftAt, toggled, type Timer } from './focus-timer.logic';
import type { FocusTimerProps } from './focus-timer.types';

export function useFocusTimer(minutes: number, onDone: FocusTimerProps['onDone']) {
  const full = minutes * 60_000;
  const [timer, setTimer] = useState<Timer>({ left: full });
  const [left, setLeft] = useState(full);
  const running = isRunning(timer);

  const look = useEffectEvent(() => {
    const rest = leftAt(timer, Date.now());
    setLeft(rest);
    if (rest > 0) return false;
    setTimer({ left: full });
    setLeft(full);
    onDone?.('finished');
    return true;
  });
  useEffect(() => {
    if (!running) return undefined;
    const clock = setInterval(() => {
      // Stops at once, so the end is told only one time.
      if (look()) clearInterval(clock);
    }, 200);
    return () => clearInterval(clock);
  }, [running]);

  return {
    running,
    /** Rounded up, so it starts with the full time and ends at zero. */
    seconds: Math.ceil(left / 1000),
    toggle: () => {
      const next = toggled(timer, Date.now());
      setTimer(next);
      setLeft(leftAt(next, Date.now()));
    },
    skip: () => {
      setTimer({ left: full });
      setLeft(full);
      onDone?.('skipped');
    },
  };
}
