import { useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { useDismiss } from '@/registry/core/dismiss';
import { nextProgress } from './share-drops.melt';
import type { ShareDropsProps } from './share-drops.types';

/** Opens, closes and shares. The drops can turn around at any moment on their way. */
export function useShare(onShare: ShareDropsProps['onShare']) {
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const { status, error, run, reset } = useAsyncAction();
  const progress = useMotionValue(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const goal = Number(open);
    if (reducedMotion) {
      progress.set(goal);
      return undefined;
    }
    let last = performance.now();
    let frame = requestAnimationFrame(function move(now) {
      progress.set(nextProgress(progress.get(), open, (now - last) / 1000));
      last = now;
      if (progress.get() !== goal) frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, [open, progress, reducedMotion]);

  function close() {
    setOpen(false);
    reset();
  }

  useDismiss(open, root, (reason) => {
    close();
    if (reason === 'escape') trigger.current?.focus();
  });

  return {
    root,
    trigger,
    open,
    progress,
    chosen,
    status,
    error,
    toggle: () => {
      if (open) close();
      else setOpen(true);
    },
    share: (id: string) => {
      if (status === 'pending') return;
      setChosen(id);
      void run((signal) => onShare(id, { signal }));
    },
  };
}
