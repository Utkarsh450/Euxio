import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { ReactNode } from 'react';
import { duration, ease } from '@/registry/core/motion';

interface TextSwapProps {
  /** Changes when the words change. */
  id: string;
  className?: string;
  children: ReactNode;
}

/** New words come into focus while the old ones blur away. Screen readers get only the new ones. */
export function TextSwap({ id, className = '', children }: TextSwapProps) {
  const still = useReducedMotion() ?? false;
  if (still) return <span className={className}>{children}</span>;
  return (
    <span className={`relative ${className}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={id}
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, filter: 'blur(4px)' }}
          transition={{ duration: duration.reveal, ease: ease.arrive }}
          className="inline-flex max-w-full min-w-0"
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
