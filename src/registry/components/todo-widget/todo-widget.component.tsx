import { Check } from 'lucide-react';
import { motion } from 'motion/react';
import { springy } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget, fillOf } from '@/registry/core/widget';
import { progressOf } from './todo-widget.logic';
import { todoWidgetStyles as styles } from './todo-widget.styles';
import type { TodoWidgetProps } from './todo-widget.types';
import { playSound } from '@/registry/core/sound';

export function TodoWidget({
  title,
  items,
  onItemChange,
  accent = 'purple',
  tone = 'ink',
  className,
  ...props
}: TodoWidgetProps) {
  const { left, part } = progressOf(items);
  const color = fillOf(accent);
  return (
    <Widget {...props} tone={tone} aria-label={title} className={cn(styles.root, className)}>
      <p className={styles.head}>
        <span className={styles.title}>{title}</span>
        <span className={styles.left}>
          <RollingNumber value={left} />
          <span className="sr-only"> left</span>
        </span>
      </p>
      <ul className={styles.list}>
        {items.map(({ id, label, done }) => (
          <li key={id}>
            <label className={styles.item}>
              <input
                type="checkbox"
                checked={done}
                onChange={(event) => {
                  playSound(event.target.checked ? 'on' : 'off');
                  onItemChange(id, event.target.checked);
                }}
                className="sr-only"
              />
              <span aria-hidden className={styles.box}>
                <motion.span
                  initial={false}
                  animate={{ scale: done ? 1 : 0 }}
                  transition={springy}
                  style={{ backgroundColor: color }}
                  className={cn(styles.fill, 'text-black')}
                >
                  <Check className="size-3.5" strokeWidth={3.5} />
                </motion.span>
              </span>
              <span className={styles.label}>
                {label}
                <motion.span
                  aria-hidden
                  initial={false}
                  animate={{ scaleX: done ? 1 : 0 }}
                  className={styles.strike}
                />
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div aria-hidden className={styles.track}>
        <motion.div
          data-bar=""
          initial={false}
          animate={{ scaleX: part }}
          style={{ backgroundColor: color }}
          className={styles.bar}
        />
      </div>
    </Widget>
  );
}
