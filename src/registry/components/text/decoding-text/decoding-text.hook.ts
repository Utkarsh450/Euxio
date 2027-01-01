import { animate, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Milliseconds between two sets of letters. Faster than this only looks like noise. */
const TICK = 45;

/** Counts from 0 to 1. Playing again starts over, and leaving the page stops it. */
export function useDecoding(duration: number) {
  const [progress, setProgress] = useState(1);
  const running = useRef<{ stop: () => void } | null>(null);
  const reducedMotion = useReducedMotion();

  const play = useCallback(() => {
    if (reducedMotion) return;
    running.current?.stop();
    let last = -TICK;
    running.current = animate(0, 1, {
      duration,
      ease: 'linear',
      onUpdate: (value) => {
        const now = performance.now();
        if (value < 1 && now - last < TICK) return;
        last = now;
        setProgress(value);
      },
    });
  }, [duration, reducedMotion]);

  useEffect(() => () => running.current?.stop(), []);

  return { progress, play };
}
