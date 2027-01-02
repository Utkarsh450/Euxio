import { animate, useMotionValue, useMotionValueEvent } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';

export type NoteState = 'burns' | 'saved' | 'gone';

/** Burns down in `duration` seconds, waits when it has to, and can be saved. */
export function useBurning(duration: number, onUndo?: () => void, onGone?: () => void) {
  const burnt = useMotionValue(0);
  const [state, setState] = useState<NoteState>('burns');
  const [isWaiting, setIsWaiting] = useState(false);
  const [left, setLeft] = useState(Math.ceil(duration));
  const going = useRef<{ stop: () => void } | null>(null);
  const finish = useEffectEvent(() => {
    setState('gone');
    onGone?.();
  });
  useMotionValueEvent(burnt, 'change', (now) => setLeft(Math.ceil((1 - now) * duration)));

  useEffect(() => {
    if (state !== 'burns' || isWaiting) return undefined;
    const burning = animate(burnt, 1, {
      duration: (1 - burnt.get()) * duration,
      ease: 'linear',
      onComplete: finish,
    });
    going.current = burning;
    return () => burning.stop();
  }, [state, isWaiting, duration, burnt]);

  return {
    burnt,
    state,
    left,
    isWaiting,
    setIsWaiting,
    undo: () => {
      if (state !== 'burns') return;
      going.current?.stop();
      setState('saved');
      playSound('off');
      // The paper grows back once the fire is out.
      animate(burnt, 0, {
        duration: 0.35 + burnt.get() * 0.6,
        delay: 0.16,
        ease: [0.3, 0, 0.1, 1],
      });
      onUndo?.();
    },
  };
}
