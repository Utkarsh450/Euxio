import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef } from 'react';
import { cn } from '@/registry/core/utils';
import type { ScrollWordsProps } from './scroll-words.types';

/** How many words are on their way at once. */
const SOFT = 4;

interface WordProps {
  children: string;
  progress: MotionValue<number>;
  from: number;
  to: number;
  faint: number;
}

function Word({ children, progress, from, to, faint }: WordProps) {
  return (
    <motion.span style={{ opacity: useTransform(progress, [from, to], [faint, 1]) }}>
      {children}{' '}
    </motion.span>
  );
}

/** Text that is read at the pace people scroll. All of it is always there for screen readers. */
export function ScrollWords({
  children,
  faint = 0.16,
  container,
  className,
  ...props
}: ScrollWordsProps) {
  const root = useRef<HTMLParagraphElement>(null);
  const still = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({
    target: root,
    offset: ['start 0.8', 'end 0.5'],
    ...(container ? { container } : {}),
  });
  const words = children.split(/\s+/).filter(Boolean);
  const steps = words.length + SOFT;
  return (
    <p {...props} ref={root} className={cn('relative text-pretty', className)}>
      {still
        ? children
        : words.map((word, i) => (
            <Word
              // The same word can come twice, and the order never changes.
              // oxlint-disable-next-line react/no-array-index-key
              key={i}
              progress={scrollYProgress}
              from={i / steps}
              to={(i + SOFT) / steps}
              faint={faint}
            >
              {word}
            </Word>
          ))}
    </p>
  );
}
