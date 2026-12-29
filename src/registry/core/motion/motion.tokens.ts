/** Seconds, as Framer Motion expects. */
export const duration = { feedback: 0.16, reveal: 0.28 } as const;

export const ease = {
  standard: [0.4, 0, 0.6, 1],
  arrive: [0.2, 0, 0, 1],
} as const;

/** No bounce: settles quickly and can be interrupted without a jump. */
export const spring = { type: 'spring', bounce: 0, visualDuration: 0.28 } as const;

/** A little overshoot, for things people push, pull or let go. */
export const springy = { type: 'spring', bounce: 0.32, visualDuration: 0.34 } as const;

export const instant = { duration: 0 } as const;

/** A short "no" for wrong input. */
export const shake = { x: [0, -7, 6, -4, 3, 0], transition: { duration: 0.36 } };
