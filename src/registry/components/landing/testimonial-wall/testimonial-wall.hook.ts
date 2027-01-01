import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { columnsFor, copiesFor } from './testimonial-wall.columns';

/** The wall is measured once it is there. Before that, it has the columns of a wide page. */
export function useWall() {
  const frame = useRef<HTMLElement>(null);
  const [columns, setColumns] = useState(3);
  const visible = useInView(frame);
  const still = useReducedMotion() ?? false;
  useLayoutEffect(() => {
    if (!frame.current) return undefined;
    const measure = () => setColumns(columnsFor(frame.current?.offsetWidth || Infinity));
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(frame.current);
    return () => watcher.disconnect();
  }, []);
  return { frame, columns, visible, still };
}

/**
 * Moves one column for ever. The browser does it away from the page's own work, so it stays smooth
 * while the page is busy. Only its pace is changed here, softly, so stopping is never a jolt.
 */
export function useDrift(pixelsPerSecond: number, up: boolean, runs: boolean, on: boolean) {
  const track = useRef<HTMLDivElement>(null);
  const set = useRef<HTMLUListElement>(null);
  const drift = useRef<Animation>(null);
  const pace = useRef(0);
  const [size, setSize] = useState({ set: 0, copies: 2 });

  useLayoutEffect(() => {
    if (!set.current) return undefined;
    const measure = () => {
      const height = set.current?.offsetHeight ?? 0;
      const frame = track.current?.parentElement?.offsetHeight ?? 0;
      setSize({ set: height, copies: copiesFor(frame, height) });
    };
    measure();
    const watcher = new ResizeObserver(measure);
    watcher.observe(set.current);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    if (!on || !track.current?.animate || size.set === 0 || pixelsPerSecond <= 0) return undefined;
    const places = ['translateY(0)', `translateY(${-size.set}px)`];
    const next = track.current.animate(
      { transform: up ? places : places.toReversed() },
      { duration: (size.set / pixelsPerSecond) * 1000, iterations: Infinity },
    );
    next.playbackRate = pace.current;
    drift.current = next;
    return () => next.cancel();
  }, [on, size.set, pixelsPerSecond, up]);

  useEffect(() => {
    const change = animate(pace.current, runs ? 1 : 0, {
      duration: 0.5,
      ease: 'easeOut',
      onUpdate: (now) => {
        pace.current = now;
        if (drift.current) drift.current.playbackRate = now;
      },
    });
    return () => change.stop();
  }, [runs]);

  return { track, set, copies: size.copies };
}
