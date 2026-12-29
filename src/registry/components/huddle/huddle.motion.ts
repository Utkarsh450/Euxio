import { spring } from '@/registry/core/motion';

const pop = { ...spring, bounce: 0.35 } as const;

/** Making room never overshoots, only the circle itself pops. */
export const seat = {
  initial: { width: 0, opacity: 0, scale: 0.4 },
  animate: { width: 68, opacity: 1, scale: 1 },
  exit: { width: 0, opacity: 0, scale: 0.4 },
  transition: { ...spring, scale: pop },
} as const;

/** The small buttons slide out of the big one. */
export const key = {
  initial: { width: 0, opacity: 0, scale: 0.6 },
  animate: { width: 52, opacity: 1, scale: 1 },
  exit: { width: 0, opacity: 0, scale: 0.6 },
  transition: spring,
} as const;

export const label = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: spring,
} as const;

/** How each of the four bars moves while someone talks. */
export const voice = [
  { scaleY: [0.4, 1, 0.5, 0.8, 0.4], duration: 0.9 },
  { scaleY: [0.7, 0.4, 1, 0.5, 0.7], duration: 0.8 },
  { scaleY: [1, 0.5, 0.8, 0.4, 1], duration: 1 },
  { scaleY: [0.5, 0.9, 0.4, 1, 0.5], duration: 0.85 },
] as const;
