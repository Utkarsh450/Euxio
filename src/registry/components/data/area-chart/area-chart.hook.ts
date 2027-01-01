import { animate, useMotionValue, useReducedMotion, type MotionValue } from 'motion/react';
import { useEffect } from 'react';
import { mix, resample } from './area-chart.curve';

const settle = { type: 'spring', bounce: 0, visualDuration: 0.7 } as const;

/** Curves that change shape from wherever they are now. They start flat, on the ground. */
export function useMorph(target: readonly (readonly number[])[]): MotionValue<number[][]> {
  const drawn = useMotionValue<number[][]>(target.map((values) => values.map(() => 0)));
  const reducedMotion = useReducedMotion();
  const key = JSON.stringify(target);

  useEffect(() => {
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- the key changes with the numbers, not with every render
    const to: number[][] = target.map((values) => [...values]);
    if (reducedMotion) {
      drawn.set(to);
      return undefined;
    }
    const from = to.map((values, index) => resample(drawn.get()[index] ?? [0], values.length));
    const controls = animate(0, 1, {
      ...settle,
      onUpdate: (amount) =>
        drawn.set(to.map((values, index) => mix(from[index] ?? [], values, amount))),
    });
    return () => controls.stop();
    // oxlint-disable-next-line react/exhaustive-deps -- see above
  }, [key, reducedMotion, drawn]);

  return drawn;
}
