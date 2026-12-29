import { GitCommitIcon } from '@phosphor-icons/react/dist/csr/GitCommit';
import { motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { levelOf, streakOf } from './streak-grid.logic';
import { strengths, streakGridStyles as styles } from './streak-grid.styles';
import type { StreakGridProps } from './streak-grid.types';

/** The days arrive as a wave, week by week. */
export function StreakGrid({
  label,
  days,
  unit,
  tone = 'ink',
  className,
  ...props
}: StreakGridProps) {
  const most = Math.max(...days);
  const total = days.reduce((sum, count) => sum + count, 0);
  return (
    <Widget {...props} tone={tone} aria-label={label} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <span aria-hidden className={styles.icon}>
          <GitCommitIcon weight="bold" className="size-6" />
        </span>
        <div className={styles.words}>
          <p className={styles.quiet}>{label}</p>
          <p className={styles.strong}>{streakOf(days)} days</p>
        </div>
        <div className={styles.right}>
          <p className={styles.quiet}>{unit}</p>
          <RollingNumber value={total} className={styles.strong} />
        </div>
      </div>
      <div aria-hidden className={styles.grid}>
        {days.map((count, index) => (
          <motion.span
            // oxlint-disable-next-line react/no-array-index-key -- a day stays in its place
            key={index}
            data-day={index}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ ...spring, delay: Math.floor(index / 7) * 0.025 + (index % 7) * 0.012 }}
            className="size-3"
          >
            <span
              style={{ opacity: strengths[levelOf(count, most)] }}
              className={cn(
                'block transition-opacity duration-300',
                styles.cell,
                count <= 0 && styles.empty,
                index === days.length - 1 && count > 0 && styles.today,
              )}
            />
          </motion.span>
        ))}
      </div>
    </Widget>
  );
}
