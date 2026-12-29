import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState, type RefObject } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { instant, spring } from '@/registry/core/motion';
import { slideProgress, TAKE_OVER } from './slide-to-confirm.progress';
import type { SlideToConfirmProps } from './slide-to-confirm.types';
import { playSound } from '@/registry/core/sound';

interface SlideOptions extends Pick<SlideToConfirmProps, 'onConfirm'> {
  track: RefObject<HTMLElement | null>;
  resetAfter: number | undefined;
  disabled: boolean;
}

export function useSlide({ track, onConfirm, resetAfter, disabled }: SlideOptions) {
  const { status, error, run, reset } = useAsyncAction();
  const progress = useMotionValue(0);
  const [value, setValue] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const reducedMotion = useReducedMotion();
  const ready = !disabled && (status === 'idle' || status === 'error');

  useMotionValueEvent(progress, 'change', (now) => setValue(Math.round(now * 100)));

  const glide = (to: number) => animate(progress, to, reducedMotion ? instant : spring);

  async function confirm() {
    glide(1);
    const { ok } = await run((signal) => onConfirm({ signal }));
    if (ok) playSound('success');
    else glide(0);
  }

  const startOver = useEffectEvent(() => {
    reset();
    glide(0);
  });
  useEffect(() => {
    if (status !== 'success' || resetAfter === undefined) return undefined;
    const timer = setTimeout(startOver, resetAfter);
    return () => clearTimeout(timer);
  }, [status, resetAfter]);

  return {
    status,
    error,
    ready,
    progress,
    value,
    grab: (x: number) => {
      if (!ready) return;
      progress.stop();
      drag.current = { x, start: progress.get() };
    },
    move: (x: number) => {
      if (!drag.current) return;
      const width = track.current?.offsetWidth ?? 0;
      progress.set(slideProgress(drag.current.start, x - drag.current.x, width));
    },
    letGo: (cancelled = false) => {
      if (!drag.current) return;
      drag.current = null;
      if (!cancelled && progress.get() >= TAKE_OVER) void confirm();
      else glide(0);
    },
    /** From the keyboard or a screen reader. Only the very end confirms. */
    step: (to: number) => {
      if (!ready) return;
      progress.stop();
      if (to >= 100) void confirm();
      else progress.set(to / 100);
    },
    leave: () => {
      if (ready && !drag.current) glide(0);
    },
  };
}
