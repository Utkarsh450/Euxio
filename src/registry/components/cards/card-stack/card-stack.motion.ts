import { spring } from '@/registry/core/motion';

/** A little slower than the shared spring, because the cards travel further. */
export const stackSpring = { ...spring, visualDuration: 0.45 } as const;
export const instant = { duration: 0 } as const;

/** Pointing at the stack opens it slightly. */
export const HOVER_SPREAD = 1.12;
