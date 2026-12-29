import {
  animate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { instant } from '@/registry/core/motion';
import { capturePointer, scaleOf } from '@/registry/core/pointer';
import { barPath, centerOf, tabAt, widthOf } from './liquid-tabs.shape';

const glide = { type: 'spring', bounce: 0.24, visualDuration: 0.42 } as const;

export function useLiquidTabs(index: number, count: number, onChoose: (index: number) => void) {
  const x = useMotionValue(centerOf(index));
  /** The tab under the bead during a drag. */
  const [over, setOver] = useState<number | null>(null);
  const grip = useRef<{ start: number; from: number; scale: number } | null>(null);
  const reducedMotion = useReducedMotion();
  const transition = reducedMotion ? instant : glide;

  const speed = useVelocity(x);
  // Smoothed, because the speed of a hand is never even.
  const lean = useSpring(
    useTransform(speed, (now) => (reducedMotion ? 0 : Math.max(-9, Math.min(9, now * -0.012)))),
    { stiffness: 500, damping: 40 },
  );
  const path = useTransform(() => barPath(widthOf(count), x.get(), lean.get()));
  const stretch = useTransform(lean, (now) => 1 + Math.abs(now) * 0.016);

  useEffect(() => {
    if (grip.current === null) animate(x, centerOf(index), transition);
  }, [index, x, transition]);

  function letGo(keep: boolean) {
    if (grip.current === null) return;
    grip.current = null;
    setOver(null);
    const next = keep ? tabAt(x.get(), count) : index;
    animate(x, centerOf(next), transition);
    if (next !== index) onChoose(next);
  }

  return {
    x,
    path,
    stretch,
    shown: over ?? index,
    grab: (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return;
      capturePointer(event.currentTarget, event.pointerId);
      x.stop();
      const scale = scaleOf(event.currentTarget.parentElement ?? event.currentTarget);
      grip.current = { start: event.clientX, from: x.get(), scale };
      setOver(tabAt(x.get(), count));
    },
    move: (event: PointerEvent<HTMLElement>) => {
      const now = grip.current;
      if (!now) return;
      const place = now.from + (event.clientX - now.start) / now.scale;
      x.set(Math.min(centerOf(count - 1), Math.max(centerOf(0), place)));
      setOver(tabAt(x.get(), count));
    },
    letGo,
  };
}
