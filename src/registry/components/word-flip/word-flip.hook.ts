import { animate, useMotionValue } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { spring } from '@/registry/core/motion';
import { nextWord } from './word-flip.cycle';

/** Goes to the next word again and again. */
export function useWordCycle(count: number, every: number, paused: boolean) {
  const [index, setIndex] = useState(0);
  const current = index < count ? index : 0;

  useEffect(() => {
    if (paused || count < 2) return undefined;
    const timer = setTimeout(() => setIndex(nextWord(current, count)), every * 1000);
    return () => clearTimeout(timer);
  }, [current, count, every, paused]);

  return current;
}

/** Makes the box as wide as the word. It also follows a new word or a font that arrives late. */
export function useFittingWidth() {
  const width = useMotionValue<number | 'auto'>('auto');
  const sizer = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const element = sizer.current;
    if (!element) return undefined;
    let flight: { stop: () => void } | null = null;
    const fit = () => {
      flight?.stop();
      const to = element.offsetWidth;
      if (width.get() === 'auto') width.set(to);
      else flight = animate(width, to, spring);
    };
    fit();
    const watcher = new ResizeObserver(fit);
    watcher.observe(element);
    return () => {
      watcher.disconnect();
      flight?.stop();
    };
  }, [width]);

  return { width, sizer };
}
