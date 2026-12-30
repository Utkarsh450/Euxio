import { animate, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import type { TurnPicture } from './picture-turn.types';

interface Options {
  pictures: readonly TurnPicture[];
  /** Seconds until the old picture is gone. */
  leaves: number;
  /** Seconds the new one takes to arrive. At 0 it already lies below the old one. */
  arrives: number;
  onTurn?: ((index: number) => void) | undefined;
}

type Phase = 'rests' | 'leaves' | 'waits' | 'arrives';

type Curve = [number, number, number, number];
/** What only covers the next picture starts at once. What has to make room for it gathers speed. */
const curves = {
  uncovers: [0.3, 0.25, 0.7, 0.85],
  leaves: [0.45, 0, 0.75, 0.6],
  arrives: [0.16, 1, 0.3, 1],
} satisfies Record<string, Curve>;

const run = (
  gone: MotionValue<number>,
  curve: keyof typeof curves,
  duration: number,
  done: () => void,
) =>
  animate(gone, curve === 'arrives' ? 0 : 1, {
    duration,
    ease: curves[curve],
    onComplete: done,
  });

/** Changes a picture for the next one while a shader takes the old one apart. `gone` goes from 0 to 1. */
export function usePictureTurn({ pictures, leaves, arrives, onTurn }: Options) {
  const still = useReducedMotion() ?? false;
  const [index, setIndex] = useState(0);
  const [below, setBelow] = useState(1);
  const [ready, setReady] = useState(false);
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
    if (arrives === 0) {
      gone.set(0);
      phase.current = 'rests';
      return;
    }
    phase.current = 'arrives';
    running.current = run(gone, 'arrives', arrives, () => {
      phase.current = 'rests';
    });
  }, [index, arrives, gone]);

  const swap = () => {
    const following = (index + 1) % pictures.length;
    setIndex(following);
    turned.current?.(following);
  };

  return {
    shown: at(index),
    below: at(below),
    ready,
    gone,
    fromX,
    fromY,
    onPicture,
    turn: (event: MouseEvent<HTMLElement>) => {
      // One that is still arriving may leave again at once.
      if (pictures.length < 2 || phase.current === 'leaves' || phase.current === 'waits') return;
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
      phase.current = 'leaves';
      running.current?.stop();
      running.current = run(gone, arrives === 0 ? 'uncovers' : 'leaves', leaves, () => {
        phase.current = 'waits';
        swap();
      });
    },
  };
}
