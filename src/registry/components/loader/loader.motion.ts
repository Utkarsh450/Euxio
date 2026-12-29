import type { Transition } from 'motion/react';

const forever = { repeat: Infinity, ease: 'easeInOut' } as const;

/** One after another, so a row of shapes moves like a wave. */
export const wave = (index: number): Transition => ({
  ...forever,
  duration: 0.9,
  delay: index * 0.13,
});

/** The yarn rolls one way and back. The eyes and the paw use the same clock. */
export const roll: Transition = { ...forever, duration: 2.4 };

export const swish: Transition = { ...forever, duration: 1.2 };

/** For people who asked for less motion: it only fades. */
export const breathe: Transition = { ...forever, duration: 2 };
