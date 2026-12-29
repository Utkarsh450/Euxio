import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { RollingDigit } from './rolling-number.digit';
import { slotsOf } from './rolling-number.slots';

interface RollingNumberProps {
  value: number;
  /** Turns the number into text, for example a price. */
  format?: (value: number) => string;
  className?: string;
}

const hidden = { width: 0, opacity: 0 };

/** Each digit rolls to its new number, and extra digits make room for themselves. */
export function RollingNumber({ value, format = String, className }: RollingNumberProps) {
  const reducedMotion = useReducedMotion() ?? false;
  const text = format(value);

  return (
    <span className={cn('relative inline-flex tabular-nums', className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex">
        <AnimatePresence initial={false}>
          {slotsOf(text).map(({ key, character, digit }) => (
            <motion.span
              key={key}
              initial={hidden}
              animate={{ width: 'auto', opacity: 1 }}
              exit={hidden}
              transition={reducedMotion ? instant : spring}
              className="block overflow-hidden whitespace-pre"
            >
              {digit === null ? character : <RollingDigit digit={digit} still={reducedMotion} />}
            </motion.span>
          ))}
        </AnimatePresence>
      </span>
    </span>
  );
}
