import { useEffect, useEffectEvent, useMemo, useState } from 'react';

/** What is left in milliseconds. It changes right when a new second begins. */
export function useTimeLeft(to: Date, onEnd: (() => void) | undefined): number | null {
  const end = to.getTime();
  // Unknown until the page runs, because a finished page cannot know what time it is.
  const [left, setLeft] = useState<number | null>(null);
  const ended = useEffectEvent(() => onEnd?.());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let isFirst = true;
    const tick = () => {
      const now = Math.max(0, end - Date.now());
      setLeft(now);
      if (now > 0) timer = setTimeout(tick, (now % 1000) + 8);
      // Not when it was over from the start.
      else if (!isFirst) ended();
      isFirst = false;
    };
    tick();
    return () => clearTimeout(timer);
  }, [end]);
  return left;
}

/** Stays the same object until something changes, so the engine only hears about real changes. */
export const useCountdownSettings = (digits: string, burst: number) =>
  useMemo(() => ({ digits, burst }), [digits, burst]);
