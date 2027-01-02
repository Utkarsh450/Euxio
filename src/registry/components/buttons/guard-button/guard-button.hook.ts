import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { playSound } from '@/registry/core/sound';
import type { GuardButtonProps } from './guard-button.types';

interface GuardOptions extends Pick<GuardButtonProps, 'onConfirm'> {
  holdFor: number;
  resetAfter: number | undefined;
  disabled: boolean;
}

/** Who pushes, and what happens when he has lost. */
export function useGuard({ onConfirm, holdFor, resetAfter, disabled }: GuardOptions) {
  const { status, error, run, reset } = useAsyncAction();
  const [isPushed, setIsPushed] = useState(false);
  const isBusy = useRef(false);
  const isReady = !disabled && (status === 'idle' || status === 'error');

  function push() {
    if (!isReady || isPushed || isBusy.current) return;
    setIsPushed(true);
  }
  function letGo() {
    if (!isPushed) return;
    setIsPushed(false);
    if (!isBusy.current) playSound('off');
  }
  async function beat() {
    if (isBusy.current) return;
    isBusy.current = true;
    setIsPushed(false);
    const { ok } = await run((signal) => onConfirm({ signal }));
    isBusy.current = false;
    if (ok) playSound('success');
  }
  // Out of sight nothing is drawn, and he could hold on for ever.
  const giveUp = useEffectEvent(() => void beat());
  useEffect(() => {
    if (!isPushed) return undefined;
    const timer = setTimeout(() => giveUp(), holdFor * 1.45);
    return () => clearTimeout(timer);
  }, [isPushed, holdFor]);
  const startOver = useEffectEvent(reset);
  useEffect(() => {
    if (status !== 'success' || resetAfter === undefined) return undefined;
    const timer = setTimeout(() => startOver(), resetAfter);
    return () => clearTimeout(timer);
  }, [status, resetAfter]);
  return { status, error, isPushed, isReady, push, letGo, beat };
}
