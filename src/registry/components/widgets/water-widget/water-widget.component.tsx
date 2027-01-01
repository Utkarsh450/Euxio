import { motion, useReducedMotion } from 'motion/react';
import { springy } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { liters, surfaceOf, wavePath } from './water-widget.logic';
import { waterWidgetStyles as styles } from './water-widget.styles';
import type { WaterWidgetProps } from './water-widget.types';

const waves = [
  { id: 'back', path: wavePath(9), seconds: 5.2 },
  { id: 'front', path: wavePath(7), seconds: 3.6 },
] as const;

/** Press it to drink a glass. When the goal is reached, the next press empties it. */
export function WaterWidget({
  amount,
  goal,
  glass = 250,
  onAmountChange,
  tone = 'ink',
  className,
  ...props
}: WaterWidgetProps) {
  const still = useReducedMotion();
  const full = amount >= goal;
  return (
    <Widget
      {...props}
      tone={tone}
      shape="circle"
      aria-label="Water"
      className={cn(styles.root, className)}
    >
      <button
        type="button"
        onClick={() => onAmountChange(full ? 0 : Math.min(goal, amount + glass))}
        className={styles.button}
      >
        <motion.span
          aria-hidden
          data-water=""
          initial={false}
          animate={{ y: `${surfaceOf(amount, goal)}%` }}
          transition={{ ...springy, visualDuration: 0.6 }}
          className={styles.water}
        >
          {waves.map(({ id, path, seconds }) => (
            <motion.svg
              key={id}
              viewBox="0 0 200 120"
              preserveAspectRatio="none"
              {...(!still && {
                animate: { x: id === 'back' ? ['-50%', '0%'] : ['0%', '-50%'] },
                transition: { duration: seconds, ease: 'linear', repeat: Infinity },
              })}
              className={styles.wave}
            >
              <path d={path} className={styles[id]} />
            </motion.svg>
          ))}
        </motion.span>
        <span className={styles.words}>
          <span className={styles.label}>Water today</span>
          <span className={styles.amount}>
            <RollingNumber value={amount} format={liters} />
            &nbsp;L
          </span>
          <span className="sr-only">
            {full ? 'Goal reached. Press to start again' : `Press to add ${glass} milliliters`}
          </span>
        </span>
      </button>
    </Widget>
  );
}
