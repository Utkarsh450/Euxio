import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useReducer, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { mealTime } from './delete-button.motion';
import { nextDelete, resting } from './delete-button.state';
import type { DeleteButtonProps } from './delete-button.types';
import { playSound } from '@/registry/core/sound';

type Options = Required<Pick<DeleteButtonProps, 'onDelete' | 'onUndo' | 'label' | 'undoTime'>> &
  Pick<DeleteButtonProps, 'onGone'>;

export function useDeleteButton({ onDelete, onUndo, onGone, label, undoTime }: Options) {
  const [{ phase }, send] = useReducer(nextDelete, resting);
  const { error, run, reset } = useAsyncAction();
  const [undone, setUndone] = useState(false);
  /** What is left of the time to undo, from 1 to 0. */
  const left = useMotionValue(1);
  const countdown = useRef<ReturnType<typeof animate> | null>(null);
  const still = useReducedMotion() ?? false;
  const letters = Array.from(label).length;

  useEffect(() => {
    if (phase !== 'eating') return undefined;
    const timer = setTimeout(() => send('eaten'), still ? 0 : mealTime(letters) * 1000 + 80);
    return () => clearTimeout(timer);
  }, [phase, letters, still]);

  const expire = useEffectEvent(() => {
    send('expired');
    onGone?.();
  });
  useEffect(() => {
    if (phase !== 'undo') return undefined;
    left.set(1);
    const timer = animate(left, 0, {
      duration: undoTime,
      ease: 'linear',
      onComplete: () => expire(),
    });
    countdown.current = timer;
    return () => {
      countdown.current = null;
      timer.stop();
    };
  }, [phase, left, undoTime]);

  async function press() {
    if (phase === 'undo') {
      send('undo');
      playSound('on');
      setUndone(true);
      reset();
      onUndo();
    }
    if (phase !== 'idle') return;
    playSound('remove');
    setUndone(false);
    send('press');
    const { ok } = await run((signal) => onDelete({ signal }));
    send(ok ? 'saved' : 'failed');
  }

  return {
    phase,
    error,
    undone,
    left,
    still,
    press: () => void press(),
    /** Nobody should have to race the clock while they are pointing at it. */
    hold: () => countdown.current?.pause(),
    release: () => countdown.current?.play(),
  };
}
