import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { instant, spring, springy } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { formatCount, shownCount } from './like-button.burst';
import { LikeBurst } from './like-button.burst.component';
import { useLike } from './like-button.hook';
import { likeButtonStyles as styles } from './like-button.styles';
import type { LikeButtonProps } from './like-button.types';

const heart =
  'M12 20.5C7 16.8 3 13.3 3 9.1A4.9 4.9 0 0 1 7.9 4.2c1.7 0 3.2.9 4.1 2.3.9-1.4 2.4-2.3 4.1-2.3A4.9 4.9 0 0 1 21 9.1c0 4.2-4 7.7-9 11.4Z';
const squeeze = { pressed: { scale: 0.76 } };

export function LikeButton({
  liked,
  count,
  onLikedChange,
  label = 'Like',
  disabled = false,
  className,
  ...props
}: LikeButtonProps) {
  const { pending, error, shown, bursting, flip } = useLike({ liked, onLikedChange });
  const reducedMotion = useReducedMotion();
  const total = shownCount(count, liked, shown);

  return (
    <MotionConfig transition={reducedMotion ? instant : springy}>
      <div {...props} className={cn(styles.root, className)}>
        <motion.button
          type="button"
          aria-pressed={shown}
          aria-busy={pending}
          disabled={disabled}
          onClick={flip}
          whileTap="pressed"
          className={cn(styles.button, shown ? styles.liked : styles.idle)}
        >
          <motion.span variants={squeeze} className={styles.heart}>
            <svg aria-hidden viewBox="0 0 24 24">
              <path d={heart} strokeLinejoin="round" className={styles.outline} />
              <motion.path
                d={heart}
                data-heart=""
                initial={false}
                animate={{ scale: shown ? 1.12 : 0 }}
                className={styles.fill}
              />
            </svg>
            <AnimatePresence>{bursting && !reducedMotion && <LikeBurst />}</AnimatePresence>
          </motion.span>
          <span className="sr-only">{`${label} ${formatCount(total)}`}</span>
          {/* The circle opens into a pill for the first like. */}
          <motion.span
            aria-hidden
            initial={false}
            animate={{ width: total > 0 ? 'auto' : 0, opacity: total > 0 ? 1 : 0 }}
            transition={reducedMotion ? instant : spring}
            className={styles.count}
          >
            <RollingNumber value={total} format={formatCount} className={styles.number} />
          </motion.span>
        </motion.button>
        {error && (
          <p role="alert" className={styles.error}>
            {error}
          </p>
        )}
      </div>
    </MotionConfig>
  );
}
