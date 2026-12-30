import { motion, useInView, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { strokes } from './marker-text.strokes';
import type { MarkerTextProps } from './marker-text.types';

const pen = [0.5, 0.1, 0.2, 1] as const;

/** Draws over your words like somebody with a pen, once they are on the screen. */
export function MarkerText({
  look = 'highlight',
  color = look === 'highlight' ? '#ffd338' : '#e5383b',
  delay = 0,
  className,
  children,
  ...props
}: MarkerTextProps) {
  const still = useReducedMotion() ?? false;
  const root = useRef<HTMLSpanElement>(null);
  // Asked of the words. A drawing that has not begun is empty, and never comes into view.
  const seen = useInView(root, { once: true, amount: 0.6 });
  const { path, width, out, seconds } = strokes[look];
  const isUnder = look === 'highlight';
  return (
    <span
      {...props}
      ref={root}
      className={cn('relative isolate inline-block max-w-full', className)}
    >
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill={isUnder ? color : 'none'}
        stroke={isUnder ? 'none' : color}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          left: `${-out[0]}em`,
          top: `${-out[1]}em`,
          width: `calc(100% + ${out[0] * 2}em)`,
          height: `calc(100% + ${out[1] * 2}em)`,
          strokeWidth: `${width}em`,
        }}
        className={cn('pointer-events-none absolute overflow-visible', isUnder && '-z-1')}
      >
        <motion.path
          key={look}
          d={path}
          vectorEffect="non-scaling-stroke"
          // A round cap would show as a dot before the pen touches the paper.
          initial={false}
          animate={
            isUnder
              ? { clipPath: seen ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)' }
              : { pathLength: seen ? 1 : 0, opacity: seen ? 1 : 0 }
          }
          transition={
            still
              ? instant
              : { duration: seconds, delay, ease: pen, opacity: { duration: 0.01, delay } }
          }
        />
      </svg>
      {/* Marker ink is light in every theme, so the words turn dark when it reaches them. */}
      <span
        style={{
          transitionDuration: still ? '0s' : `${seconds * 0.6}s`,
          transitionDelay: still ? '0s' : `${delay + seconds * 0.2}s`,
        }}
        className={cn('transition-colors', isUnder && seen && 'text-[#1a1a1a]')}
      >
        {children}
      </span>
    </span>
  );
}
