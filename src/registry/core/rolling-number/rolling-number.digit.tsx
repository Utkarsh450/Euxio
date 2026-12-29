import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { rollBy } from './rolling-number.slots';

// The extra 0 at the end lets 9 roll into 0 without a seam.
const strip = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0];

/** One wheel. It only ever moves one element, so quick changes cannot pile up. */
export function RollingDigit({ digit, still }: { digit: number; still: boolean }) {
  const position = useMotionValue(digit);
  const target = useRef(digit);
  const y = useTransform(position, (now) => `${((((now % 10) + 10) % 10) * -100) / strip.length}%`);

  useEffect(() => {
    const step = rollBy(target.current, digit);
    if (step === 0) return;
    target.current += step;
    // Starts from the current place and speed, even halfway through a roll.
    animate(position, target.current, still ? instant : spring);
  }, [digit, position, still]);
  useEffect(() => () => position.stop(), [position]);

  return (
    <span className="relative block mask-y-from-85%">
      <span className="invisible">0</span>
      <motion.span style={{ y }} className="absolute inset-x-0 top-0 will-change-transform">
        {strip.map((number, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- the strip never changes
          <span key={index} className="block">
            {number}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
