import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { wrapIndex } from './card-stack.layout';

interface Options {
  index: number | undefined;
  defaultIndex: number | undefined;
  onIndexChange: ((index: number) => void) | undefined;
  count: number;
  /** Seconds between automatic moves. */
  autoPlay: number | undefined;
  paused: boolean;
}

/** Holds the front card, and moves keyboard focus along with it. */
export function useCardStack({
  index,
  defaultIndex = 0,
  onIndexChange,
  count,
  autoPlay,
  paused,
}: Options) {
  const [ownIndex, setOwnIndex] = useState(defaultIndex);
  const front = count === 0 ? 0 : wrapIndex(index ?? ownIndex, count);
  const stackId = useId();
  const focusedStack = useRef<Element | null>(null);

  useEffect(() => {
    focusedStack.current
      ?.querySelector<HTMLElement>('[aria-current="true"]')
      ?.focus({ preventScroll: true });
    focusedStack.current = null;
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- runs when the front card changes
  }, [front]);

  function goTo(next: number) {
    const target = wrapIndex(next, count);
    if (target === front) return;
    const stack = document.activeElement?.closest('[data-card-stack]');
    focusedStack.current = stack?.getAttribute('data-card-stack') === stackId ? stack : null;
    if (index === undefined) setOwnIndex(target);
    onIndexChange?.(target);
  }

  const advance = useEffectEvent(() => goTo(front + 1));
  // Starts over with every new front card, so a click never causes a double move.
  useEffect(() => {
    if (!autoPlay || paused) return undefined;
    const timer = setTimeout(advance, autoPlay * 1000);
    return () => clearTimeout(timer);
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- front restarts the wait
  }, [autoPlay, paused, front]);

  return { front, stackId, goTo };
}
