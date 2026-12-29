import { LightningIcon } from '@phosphor-icons/react/dist/csr/Lightning';
import { motion, useReducedMotion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget, fillOf } from '@/registry/core/widget';
import { accentAt, cellsOf } from './battery-widget.logic';
import { batteryWidgetStyles as styles } from './battery-widget.styles';
import type { BatteryWidgetProps } from './battery-widget.types';

export function BatteryWidget({
  level,
  charging = false,
  note,
  tone = 'paper',
  className,
  ...props
}: BatteryWidgetProps) {
  const color = fillOf(accentAt(level, charging));
  const still = useReducedMotion();
  return (
    <Widget {...props} tone={tone} aria-label="Battery" className={cn(styles.root, className)}>
      <p className={styles.level}>
        <LightningIcon aria-hidden weight="fill" style={{ color }} className={styles.bolt} />
        <RollingNumber value={Math.round(level)} />%
        {charging && <span className="sr-only">charging</span>}
      </p>
      <div aria-hidden className={styles.cells}>
        {cellsOf(level, 5).map((full, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- a cell stays in its place
          <span key={index} className={styles.cell}>
            <motion.span
              data-cell={index}
              initial={false}
              animate={{ scaleY: full }}
              style={{ backgroundColor: color }}
              className={styles.fill}
            />
            {charging && !still && full > 0 && (
              <motion.span
                animate={{ x: ['-120%', '320%'] }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.16,
                  repeat: Infinity,
                  repeatDelay: 1.6,
                }}
                className={styles.shine}
              />
            )}
          </span>
        ))}
      </div>
      <p className={styles.note}>{note}</p>
    </Widget>
  );
}
