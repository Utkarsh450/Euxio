import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import type { BurnAwayProps } from './burn-away.types';

type Options = Required<Pick<BurnAwayProps, 'pictures' | 'duration'>> & {
  onTurn: BurnAwayProps['onTurn'] | undefined;
};
type Phase = 'rests' | 'burns' | 'waits';

/** Burns a picture, with the next one below it. `gone` goes from 0 to 1. */
export function useBurnAway({ pictures, duration, onTurn }: Options) {
  const still = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [below, setBelow] = useState(1);
  const [ready, setReady] = useState(false);
  const [burning, setBurning] = useState(false);
  const gone = useMotionValue(0);
  const fromX = useMotionValue(0);
  const fromY = useMotionValue(0);
  const phase = useRef<Phase>('rests');
  const running = useRef<{ stop: () => void } | null>(null);
  const turned = useRef(onTurn);
  useEffect(() => {
    turned.current = onTurn;
  }, [onTurn]);
  useEffect(() => () => running.current?.stop(), []);

  const at = (place: number) => pictures[place % Math.max(1, pictures.length)];
  const next = at(index + 1)?.src;
  /** A picture the shader may not read. It is shown as it is. */
  const refused = useRef<string>(undefined);
  useEffect(() => {
    if (!next) return;
    const ahead = new Image();
    ahead.crossOrigin = 'anonymous';
    ahead.addEventListener('error', () => {
      refused.current = next;
    });
    ahead.src = next;
  }, [next]);

  /** The shader has the new picture. */
  const onPicture = useCallback(() => {
    setReady(true);
    if (phase.current !== 'waits') return;
    setBelow(index + 1);
    gone.set(0);
    phase.current = 'rests';
    setBurning(false);
  }, [index, gone]);

  const swap = () => {
    const following = (index + 1) % pictures.length;
    setIndex(following);
    turned.current?.(following);
  };

  return {
    shown: at(index),
    below: at(below),
    ready,
    burning,
    gone,
    fromX,
    fromY,
    onPicture,
    turn: (event: MouseEvent<HTMLElement>) => {
      if (pictures.length < 2 || phase.current !== 'rests') return;
      const plain = refused.current === next;
      if (!ready || still || plain) {
        if (plain) setReady(false);
        swap();
        setBelow(index + 2);
        return;
      }
      const box = event.currentTarget.getBoundingClientRect();
      const keyboard = event.detail === 0;
      fromX.set(keyboard ? 0 : (event.clientX - box.left - box.width / 2) / box.height);
      fromY.set(keyboard ? 0 : (box.top + box.height / 2 - event.clientY) / box.height);
      phase.current = 'burns';
      setBurning(true);
      running.current = animate(gone, 1, {
        duration,
        ease: [0.3, 0.25, 0.7, 0.85],
        onComplete: () => {
          phase.current = 'waits';
          swap();
        },
      });
    },
  };
}
