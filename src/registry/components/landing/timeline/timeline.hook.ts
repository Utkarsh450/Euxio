import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** Where the line ends, and how many steps it has reached. */
export function useTimeline(reach: number, container?: RefObject<HTMLElement | null>) {
  const root = useRef<HTMLOListElement>(null);
  const still = useReducedMotion() ?? false;
  const [reached, setReached] = useState(1);
  const { scrollYProgress } = useScroll({
    target: root,
    offset: [`start ${reach}`, `end ${reach}`],
    ...(container ? { container } : {}),
  });
  const soft = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.0005 });
  const line = still ? scrollYProgress : soft;

  const count = useCallback((progress: number) => {
    const list = root.current;
    if (!list) return;
    const end = progress * list.offsetHeight;
    const dots = [...list.querySelectorAll<HTMLElement>('[data-dot]')];
    // The first one is always reached: something has begun.
    setReached(Math.max(1, dots.filter((dot) => dot.offsetTop <= end).length));
  }, []);
  useMotionValueEvent(line, 'change', count);
  useLayoutEffect(() => count(line.get()), [count, line]);

  return { root, line, reached };
}
