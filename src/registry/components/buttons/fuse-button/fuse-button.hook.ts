import { animate, useMotionValue } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { playSound } from '@/registry/core/sound';
import type { FuseButtonProps } from './fuse-button.types';

interface FuseOptions extends Pick<FuseButtonProps, 'onConfirm'> {
  holdFor: number;
  resetAfter: number | undefined;
  disabled: boolean;
}

/** Burns while it is held, and grows back when it is let go. */
export function useFuse({ onConfirm, holdFor, resetAfter, disabled }: FuseOptions) {
  const { status, error, run, reset } = useAsyncAction();
  const burnt = useMotionValue(0);
  const [isLit, setIsLit] = useState(false);
  const burning = useRef<{ stop: () => void } | null>(null);
  const isReady = !disabled && (status === 'idle' || status === 'error');

  function light() {
    if (!isReady || burning.current) return;
    setIsLit(true);
    playSound('tick');
    // Caught while it grows back, it goes on from there.
    burning.current = animate(burnt, 1, {
      duration: ((1 - burnt.get()) * holdFor) / 1000,
      ease: 'linear',
      onComplete: () => void finish(),
    });
  }
  async function finish() {
    burning.current = null;
    setIsLit(false);
    const { ok } = await run((signal) => onConfirm({ signal }));
    if (ok) playSound('success');
    else burnt.set(0);
  }
  function putOut() {
    if (!burning.current) return;
    burning.current.stop();
    burning.current = null;
    setIsLit(false);
    playSound('off');
    animate(burnt, 0, { duration: 0.2 + burnt.get() * 0.35, ease: [0.4, 0, 0.2, 1] });
  }

  const startOver = useEffectEvent(() => {
    reset();
    burnt.set(0);
  });
  useEffect(() => {
    if (status !== 'success' || resetAfter === undefined) return undefined;
    const timer = setTimeout(startOver, resetAfter);
    return () => clearTimeout(timer);
  }, [status, resetAfter]);
  useEffect(
    () => () => {
      burning.current?.stop();
      burning.current = null;
    },
    [],
  );

  return { status, error, burnt, isLit, isReady, light, putOut };
}
