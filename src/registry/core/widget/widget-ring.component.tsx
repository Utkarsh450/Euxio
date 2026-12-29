import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cn } from '@/registry/core/utils';
import { fillOf } from './widget.styles';
import type { WidgetAccent } from './widget.types';

interface WidgetRingProps {
  /** From 0 to 1. */
  value: number;
  accent: WidgetAccent;
  className?: string;
  children?: ReactNode;
}

/** A ring that fills. Say its value in text too: the drawing is hidden from screen readers. */
export function WidgetRing({ value, accent, className, children }: WidgetRingProps) {
  const part = Math.min(1, Math.max(0, value));
  return (
    <span className={cn('relative flex size-12 shrink-0 items-center justify-center', className)}>
      <svg aria-hidden viewBox="0 0 40 40" className="absolute inset-0 -rotate-90">
        <circle
          cx="20"
          cy="20"
          r="18"
          className="fill-none stroke-current stroke-[2.6] opacity-15"
        />
        <motion.circle
          cx="20"
          cy="20"
          r="18"
          pathLength={1}
          strokeLinecap="round"
          initial={false}
          animate={{ strokeDasharray: `${part} 2`, opacity: part > 0 ? 1 : 0 }}
          style={{ stroke: fillOf(accent) }}
          className="fill-none stroke-[2.6]"
        />
      </svg>
      {children}
    </span>
  );
}
