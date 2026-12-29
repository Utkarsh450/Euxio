import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import type { Point } from './context-menu.place';

export interface Opening {
  /** Every opening is a new menu, so one can fade out while the next one grows. */
  id: number;
  point: Point;
  byKeyboard: boolean;
}

const focusable = 'a[href], button:not(:disabled), input, select, textarea, [tabindex]';

/** Remembers where the menu opened, and who gets the focus back. */
export function useOpening(
  menu: RefObject<HTMLElement | null>,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [opening, setOpening] = useState<Opening | null>(null);
  const count = useRef(0);
  const origin = useRef<HTMLElement | null>(null);

  function open(point: Point, target: Element, byKeyboard = false) {
    count.current += 1;
    origin.current = target.closest<HTMLElement>(focusable);
    setOpening({ id: count.current, point, byKeyboard });
    onOpenChange?.(true);
  }

  function close(returnFocus: boolean) {
    if (!opening) return;
    setOpening(null);
    onOpenChange?.(false);
    if (returnFocus) origin.current?.focus({ preventScroll: true });
  }

  useDismiss(opening !== null, menu, (reason) => close(reason === 'escape'));

  // The menu belongs to a place on the screen. When that moves away, it closes.
  const leave = useEffectEvent(() => close(true));
  const isOpen = opening !== null;
  useEffect(() => {
    if (!isOpen) return undefined;
    const moved = () => leave();
    window.addEventListener('scroll', moved, { capture: true, passive: true });
    window.addEventListener('resize', moved);
    window.addEventListener('blur', moved);
    return () => {
      window.removeEventListener('scroll', moved, { capture: true });
      window.removeEventListener('resize', moved);
      window.removeEventListener('blur', moved);
    };
  }, [isOpen]);

  return { opening, open, close };
}
