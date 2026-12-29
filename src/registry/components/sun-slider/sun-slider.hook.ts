import { animate, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { spring } from '@/registry/core/motion';

/** Follows a value softly, so a press far away becomes a short trip of the sun. */
export function useSmooth(value: number): number {
  const still = useReducedMotion() ?? false;
  const moving = useMotionValue(value);
  const [shown, setShown] = useState(value);
  useEffect(() => moving.on('change', setShown), [moving]);
  useEffect(() => {
    if (still) moving.set(value);
    else animate(moving, value, spring);
  }, [moving, value, still]);
  useEffect(() => () => moving.stop(), [moving]);
  return shown;
}
