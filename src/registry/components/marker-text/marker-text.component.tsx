import { motion, useReducedMotion } from 'motion/react';
import { instant } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { strokes } from './marker-text.strokes';
import type { MarkerTextProps } from './marker-text.types';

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
  const { path, width, out, seconds } = strokes[look];
  const isUnder = look === 'highlight';
  return (
    <span {...props} className={cn('relative isolate inline-block whitespace-nowrap', className)}>
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
        stroke={color}
        strokeLinecap={isUnder ? 'butt' : 'round'}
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
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={
            still
              ? instant
              : {
                  pathLength: { duration: seconds, delay, ease: [0.5, 0.1, 0.2, 1] },
                  opacity: { duration: 0.01, delay },
                }
          }
        />
      </svg>
      {/* Yellow is light in every theme, so the words on it are always dark. */}
      <span className={cn(isUnder && 'text-[#1a1a1a]')}>{children}</span>
    </span>
  );
}
