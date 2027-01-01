import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, springy } from '@/registry/core/motion';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { dragTo } from './toggle.shape';
import type { ToggleProps } from './toggle.types';
import { playSound } from '@/registry/core/sound';

type Options = Pick<ToggleProps, 'checked' | 'onCheckedChange'> & { disabled: boolean };

/** Pixels before a press becomes a drag. */
const THRESHOLD = 3;

export function useToggle({ checked, onCheckedChange, disabled }: Options) {
  const { status, error, run } = useAsyncAction();
  const [wanted, setWanted] = useState(checked);
  const pending = status === 'pending';
  /** Shows the new state at once, and the old one again if saving fails. */
  const shown = pending ? wanted : checked;
  const progress = useMotionValue(shown ? 1 : 0);
  const stretch = useMotionValue(0);
  const press = useRef<{ x: number; start: number; scale: number; moved: boolean } | null>(null);
  /** The click that follows a drag must not flip it again. */
  const dragged = useRef(false);
  const transition = useReducedMotion() ? instant : springy;

  useEffect(() => {
    animate(progress, shown ? 1 : 0, transition);
  }, [shown, progress, transition]);

  function change(next: boolean) {
    if (disabled || pending) return;
    playSound(next ? 'on' : 'off');
    setWanted(next);
    void run((signal) => onCheckedChange(next, { signal }));
  }

  return {
    pending,
    error,
    shown,
    progress,
    stretch,
    flip: () => {
      if (dragged.current) dragged.current = false;
      else change(!shown);
    },
    forgetDrag: () => {
      dragged.current = false;
    },
    grab: (event: PointerEvent<HTMLElement>) => {
      dragged.current = false;
      if (event.button !== 0 || disabled || pending) return;
      capturePointer(event.currentTarget, event.pointerId);
      press.current = {
        x: event.clientX,
        start: shown ? 1 : 0,
        scale: scaleOf(event.currentTarget),
        moved: false,
      };
      animate(stretch, 1, transition);
    },
    move: (event: PointerEvent<HTMLElement>) => {
      const now = press.current;
      if (!now) return;
      const distance = (event.clientX - now.x) / now.scale;
      if (Math.abs(distance) > THRESHOLD) now.moved = true;
      if (now.moved) progress.set(dragTo(now.start, distance));
    },
    letGo: (cancelled = false) => {
      const now = press.current;
      if (!now) return;
      press.current = null;
      animate(stretch, 0, transition);
      if (!now.moved) return;
      dragged.current = !cancelled;
      const next = progress.get() >= 0.5;
      if (!cancelled && next !== shown) change(next);
      else animate(progress, shown ? 1 : 0, transition);
    },
  };
}
