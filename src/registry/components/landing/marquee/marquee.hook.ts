import { useAnimationFrame, useInView, useMotionValue, useSpring } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { copiesFor, wrap } from './marquee.loop';

/** After a hidden tab, a frame can be seconds long. The row must not jump then. */
const LONGEST_FRAME = 50;

/** Moves the row by `speed` pixels a second. Speed changes softly, so stopping is never a jolt. */
export function useMarquee(speed: number) {
  const frame = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLUListElement>(null);
  const size = useRef(0);
  const [copies, setCopies] = useState(2);
  const x = useMotionValue(0);
  const pace = useSpring(speed, { stiffness: 120, damping: 24 });
  const visible = useInView(frame);

  useEffect(() => {
    pace.set(speed);
  }, [pace, speed]);

  useLayoutEffect(() => {
    if (!frame.current || !set.current) return undefined;
    const measure = () => {
      size.current = set.current?.offsetWidth ?? 0;
      setCopies(copiesFor(frame.current?.offsetWidth ?? 0, size.current));
      x.set(wrap(x.get(), size.current));
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(frame.current);
    watcher.observe(set.current);
    return () => watcher.disconnect();
  }, [x]);

  useAnimationFrame((_time, delta) => {
    const now = pace.get();
    if (!visible || Math.abs(now) < 0.05) return;
    x.set(wrap(x.get() - (now * Math.min(delta, LONGEST_FRAME)) / 1000, size.current));
  });

  /** Brings a focused item into view. Only the first set can be focused. */
  function show(item: HTMLElement) {
    const place = item.getBoundingClientRect();
    const view = frame.current?.getBoundingClientRect();
    if (!view || (place.left >= view.left && place.right <= view.right)) return;
    x.set(wrap(x.get() + view.left - place.left + 24, size.current));
  }

  return { frame, set, x, copies, show };
}
