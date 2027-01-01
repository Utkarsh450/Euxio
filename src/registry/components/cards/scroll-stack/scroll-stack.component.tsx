import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { useRef, type ReactNode } from 'react';
import { cn } from '@/registry/core/utils';
import type { ScrollStackProps } from './scroll-stack.types';

interface CardProps {
  children: ReactNode;
  progress: MotionValue<number>;
  index: number;
  count: number;
  top: number;
  peek: number;
}

function Card({ children, progress, index, count, top, peek }: CardProps) {
  const still = useReducedMotion() ?? false;
  const after = count - 1 - index;
  const from = count > 1 ? index / (count - 1) : 0;
  const scale = useTransform(progress, [from, 1], [1, still ? 1 : 1 - after * 0.045]);
  const shade = useTransform(progress, [from, 1], [0, Math.min(0.45, after * 0.12)]);
  return (
    <div style={{ top: top + index * peek }} className="sticky">
      <motion.div style={{ scale }} className="relative origin-top overflow-hidden rounded-3xl">
        {children}
        {/* The ones below lie in the shade of the pile. */}
        <motion.div
          aria-hidden
          style={{ opacity: shade }}
          className="pointer-events-none absolute inset-0 bg-black"
        />
      </motion.div>
    </div>
  );
}

/** Each card stops below the one before it, and the pile leans back as it grows. */
export function ScrollStack({
  cards,
  top = 24,
  peek = 14,
  container,
  className,
  ...props
}: ScrollStackProps) {
  const root = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: root,
    offset: ['start start', 'end end'],
    ...(container ? { container } : {}),
  });
  return (
    <div {...props} ref={root} className={cn('relative flex flex-col gap-6', className)}>
      {cards.map(({ id, content }, index) => (
        <Card
          key={id}
          progress={scrollYProgress}
          index={index}
          count={cards.length}
          top={top}
          peek={peek}
        >
          {content}
        </Card>
      ))}
    </div>
  );
}
