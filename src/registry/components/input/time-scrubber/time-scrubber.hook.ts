import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { instant } from '@/registry/core/motion';
import {
  landing,
  PIXELS_PER_MINUTE,
  rulerOffset,
  snapTime,
  type TimeRange,
} from './time-scrubber.time';
import { playSound } from '@/registry/core/sound';

const coast = { type: 'spring', bounce: 0, visualDuration: 0.5 } as const;

export function useRuler(value: number, onValueChange: (value: number) => void, range: TimeRange) {
  const x = useMotionValue(-value * PIXELS_PER_MINUTE);
  /** The time under the red line right now. */
  const [shown, setShown] = useState(value);
  const drag = useRef<{ from: number; start: number } | null>(null);
  /** Where the ruler is heading, so a new `value` from outside is noticed. */
  const target = useRef(value);
  const reducedMotion = useReducedMotion();

  useMotionValueEvent(x, 'change', (now) => {
    const next = snapTime(-now / PIXELS_PER_MINUTE, range);
    if (next !== shown) playSound('tick');
    setShown(next);
  });

  function glide(to: number) {
    target.current = to;
    animate(x, -to * PIXELS_PER_MINUTE, reducedMotion ? instant : coast);
  }
  function choose(to: number) {
    glide(to);
    if (to !== value) onValueChange(to);
  }

  const follow = useEffectEvent((next: number) => {
    if (next !== target.current && !drag.current) glide(next);
  });
  useEffect(() => follow(value), [value]);

  return {
    x,
    shown,
    choose,
    grab: (from: number) => {
      x.stop();
      drag.current = { from, start: x.get() };
    },
    move: (to: number) => {
      if (drag.current) x.set(rulerOffset(drag.current.start + to - drag.current.from, range));
    },
    letGo: () => {
      if (!drag.current) return;
      drag.current = null;
      choose(landing(x.get(), x.getVelocity(), range));
    },
  };
}
