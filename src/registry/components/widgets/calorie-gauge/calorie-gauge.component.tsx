import { motion } from 'motion/react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget, fillOf } from '@/registry/core/widget';
import { arcOf, sweep } from './calorie-gauge.logic';
import { calorieGaugeStyles as styles } from './calorie-gauge.styles';
import type { CalorieGaugeProps } from './calorie-gauge.types';

const format = (value: number) => value.toLocaleString('en-US');
const circle = { cx: 50, cy: 50, r: 43, pathLength: 1, strokeLinecap: 'round' } as const;

export function CalorieGauge({
  label,
  icon,
  value,
  goal,
  accent = 'orange',
  tone = 'paper',
  className,
  ...props
}: CalorieGaugeProps) {
  const arc = arcOf(value, goal);
  const color = fillOf(accent);
  return (
    <Widget {...props} tone={tone} aria-label={label} className={cn(styles.root, className)}>
      <svg aria-hidden viewBox="0 0 100 100" className={styles.svg}>
        <circle {...circle} strokeDasharray={`${sweep} 2`} className={styles.track} />
        <motion.circle
          {...circle}
          data-arc=""
          initial={{ strokeDasharray: '0 2' }}
          animate={{ strokeDasharray: `${arc} 2`, opacity: arc > 0 ? 1 : 0 }}
          style={{ stroke: color }}
          className={styles.arc}
        />
      </svg>
      <span aria-hidden style={{ color }} className={styles.icon}>
        {icon}
      </span>
      <RollingNumber value={value} format={format} className={styles.value} />
      <p className={styles.label}>{label}</p>
    </Widget>
  );
}
