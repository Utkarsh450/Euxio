import { motion, useReducedMotion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { LoaderCat } from './loader-cat.component';
import { breathe, wave } from './loader.motion';
import { loaderStyles as styles } from './loader.styles';
import type { LoaderProps, LoaderVariant } from './loader.types';

const row = [0, 1, 2, 3];

function shape(variant: LoaderVariant, isMoving: boolean) {
  if (variant === 'cat') return <LoaderCat isMoving={isMoving} />;
  if (variant === 'ring')
    return (
      <svg viewBox="0 0 24 24" className={cn(styles.drawing, isMoving && 'animate-spin')}>
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          opacity="0.2"
        />
        <path
          d="M12 3a9 9 0 0 1 9 9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  const isDots = variant === 'dots';
  return (
    <span className={isDots ? styles.dots : styles.bars}>
      {(isDots ? row.slice(1) : row).map((index) => (
        <motion.span
          key={index}
          className={isDots ? styles.dot : styles.bar}
          animate={
            isMoving
              ? isDots
                ? { y: ['0%', '-70%', '0%'], opacity: [0.4, 1, 0.4] }
                : { scaleY: [0.4, 1, 0.4] }
              : {}
          }
          transition={wave(index)}
        />
      ))}
    </span>
  );
}

/** Says that something is on its way. Use a loading card when you know the shape of what comes. */
export function Loader({
  variant = 'cat',
  label = 'Loading',
  size = variant === 'cat' ? 64 : 32,
  className,
  style,
  ...props
}: LoaderProps) {
  const isStill = useReducedMotion() ?? false;
  return (
    <output
      {...props}
      className={cn(styles.root, className)}
      style={{ ...style, height: size, fontSize: size }}
    >
      <motion.span
        aria-hidden
        className="flex h-full"
        animate={{ opacity: isStill ? [1, 0.45, 1] : 1 }}
        transition={isStill ? breathe : { duration: 0 }}
      >
        {shape(variant, !isStill)}
      </motion.span>
      <span className="sr-only">{label}</span>
    </output>
  );
}
