import { motion } from 'motion/react';
import { springy } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { Widget, fillOf } from '@/registry/core/widget';
import { statusOf } from './switch-widget.logic';
import { switchWidgetStyles as styles } from './switch-widget.styles';
import type { SwitchWidgetProps } from './switch-widget.types';
import { playSound } from '@/registry/core/sound';

const off = 'color-mix(in srgb, currentColor 38%, transparent)';

/** The whole widget is the switch, so it is easy to hit. */
export function SwitchWidget({
  icon,
  label,
  on,
  onChange,
  detail,
  accent = 'green',
  tone = 'paper',
  className,
  ...props
}: SwitchWidgetProps) {
  return (
    <Widget {...props} tone={tone} className={cn('p-0', className)}>
      <label className={cn(styles.root, 'p-4')}>
        <motion.span
          aria-hidden
          initial={false}
          animate={{ opacity: on ? 0.42 : 0, scale: on ? 1 : 0.5 }}
          style={{ color: fillOf(accent) }}
          className={styles.glow}
        />
        <span
          aria-hidden
          style={{
            backgroundColor: on ? '#4d7cdc' : '#74747a',
            boxShadow: on ? '0 0 16px -1px rgb(77 124 220 / 0.7)' : 'none',
          }}
          className={styles.icon}
        >
          {icon}
        </span>
        <span className={styles.label}>{label}</span>
        <span className={styles.row}>
          <span aria-hidden className={styles.status}>
            {statusOf(on, detail)}
          </span>
          <span
            aria-hidden
            style={{ backgroundColor: on ? fillOf(accent) : off }}
            className={styles.track}
          >
            <motion.span
              data-thumb=""
              initial={false}
              animate={{ x: on ? 20 : 0 }}
              transition={springy}
              className={styles.thumb}
            />
          </span>
        </span>
        <input
          type="checkbox"
          role="switch"
          aria-label={label}
          checked={on}
          aria-checked={on}
          onChange={(event) => {
            playSound(event.target.checked ? 'on' : 'off');
            onChange(event.target.checked);
          }}
          className="sr-only"
        />
      </label>
    </Widget>
  );
}
