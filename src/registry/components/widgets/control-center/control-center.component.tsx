import { motion, useTransform } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { toneClass, Widget } from '@/registry/core/widget';
import { useTallSlider } from './control-center.hook';
import { controlCenterStyles as styles } from './control-center.styles';
import type { ControlCenterProps } from './control-center.types';

export function ControlCenter({
  label,
  icon,
  value,
  onValueChange,
  buttons,
  onToggle,
  tone = 'paper',
  className,
  ...props
}: ControlCenterProps) {
  const { stretch, handlers } = useTallSlider(value, onValueChange);
  const scaleY = useTransform(stretch, (now) => 1 + Math.abs(now) / 160);
  const scaleX = useTransform(stretch, (now) => 1 - Math.abs(now) / 260);
  const y = useTransform(stretch, (now) => -now / 2);
  return (
    <Widget {...props} tone={tone} aria-label="Controls" className={cn(styles.root, className)}>
      <motion.div
        {...handlers}
        data-slider=""
        style={{ scaleX, scaleY, y }}
        className={cn(toneClass[tone], styles.slider)}
      >
        <span
          aria-hidden
          data-fill=""
          style={{ transform: `scaleY(${value / 100})` }}
          className={styles.fill}
        />
        <span aria-hidden className={styles.icon}>
          {icon}
        </span>
        <input
          type="range"
          aria-label={label}
          min={0}
          max={100}
          value={value}
          onChange={(event) => onValueChange(event.target.valueAsNumber)}
          className="sr-only"
        />
      </motion.div>
      <div className={styles.buttons}>
        {buttons.map(({ id, label: name, icon: face, on }) => (
          <motion.button
            key={id}
            type="button"
            aria-label={name}
            aria-pressed={on}
            whileTap={{ scale: 0.88 }}
            onClick={() => onToggle(id)}
            className={cn(
              toneClass[tone === 'ink' ? 'graphite' : 'ink'],
              styles.button,
              on && styles.on,
            )}
          >
            {face}
          </motion.button>
        ))}
      </div>
    </Widget>
  );
}
