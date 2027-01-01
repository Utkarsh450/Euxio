import { motion, useTransform, type MotionValue } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { starRatingStyles as styles } from './star-rating.styles';

const path =
  'M12 2.6c.5 0 .9.3 1.1.7l2.3 4.8 5.2.7c1 .2 1.4 1.4.7 2.1l-3.8 3.7.9 5.2c.2 1-.9 1.8-1.8 1.3L12 18.6l-4.6 2.5c-.9.5-2-.3-1.8-1.3l.9-5.2-3.8-3.7c-.7-.7-.3-1.9.7-2.1l5.2-.7 2.3-4.8c.2-.4.6-.7 1.1-.7Z';

function Star({ index, filled }: { index: number; filled?: MotionValue<number> | undefined }) {
  return (
    <span className={styles.slot}>
      <svg aria-hidden viewBox="0 0 24 24" className={styles.star}>
        {filled ? (
          <PoppingStar index={index} filled={filled} />
        ) : (
          <path d={path} fill="currentColor" />
        )}
      </svg>
    </span>
  );
}

/** Grows as the color reaches it. */
function PoppingStar({ index, filled }: { index: number; filled: MotionValue<number> }) {
  const scale = useTransform(filled, [index + 0.3, index + 1], [0.35, 1.08]);
  return <motion.path d={path} fill="currentColor" style={{ scale }} />;
}

/** One row of stars. With `filled` they are the bright ones on the color. */
export function Stars({ count, filled }: { count: number; filled?: MotionValue<number> }) {
  return (
    <span className={cn(styles.stars, filled && styles.bright)}>
      {Array.from({ length: count }, (_, index) => (
        <Star key={index} index={index} filled={filled} />
      ))}
    </span>
  );
}
