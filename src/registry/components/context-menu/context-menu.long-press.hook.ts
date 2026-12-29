import { useEffect, useRef, type PointerEvent } from 'react';
import type { Point } from './context-menu.place';

const delay = 480;
const slack = 10;

/** Holding a finger still. Moving it means scrolling, so that stops the wait. */
export function useLongPress(onLongPress: (point: Point, target: HTMLElement) => void) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const start = useRef<Point | null>(null);
  const fired = useRef(false);

  function cancel() {
    clearTimeout(timer.current);
    start.current = null;
  }
  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      fired.current = false;
      cancel();
      if (event.pointerType !== 'touch' || !(event.target instanceof HTMLElement)) return;
      const point = { x: event.clientX, y: event.clientY };
      const { target } = event;
      start.current = point;
      timer.current = setTimeout(() => {
        fired.current = true;
        onLongPress(point, target);
      }, delay);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      const from = start.current;
      if (from && Math.hypot(event.clientX - from.x, event.clientY - from.y) > slack) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    /** Letting go after a long press is not a click on what is below. */
    swallowClick: () => {
      const wasLong = fired.current;
      fired.current = false;
      return wasLong;
    },
  };
}
