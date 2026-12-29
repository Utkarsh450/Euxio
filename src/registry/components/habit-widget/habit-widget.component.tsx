import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { accentOf, Widget, WidgetRing, fillOf } from '@/registry/core/widget';
import { leftText, nextOf } from './habit-widget.logic';
import { habitWidgetStyles as styles } from './habit-widget.styles';
import type { HabitWidgetProps } from './habit-widget.types';

export function HabitWidget({
  name,
  icon,
  done,
  goal,
  unit,
  onDoneChange,
  step = 1,
  accent = 'orange',
  tone = 'graphite',
  className,
  ...props
}: HabitWidgetProps) {
  const part = goal > 0 ? done / goal : 0;
  const color = accentOf(accent);
  const full = part >= 1;
  return (
    <Widget {...props} tone={tone} aria-label={name} className={cn(styles.root, className)}>
      <motion.span
        aria-hidden
        initial={false}
        animate={{ opacity: 0.25 + Math.min(1, part) * 0.5, scale: 0.7 + Math.min(1, part) * 0.5 }}
        style={{ color: fillOf(accent) }}
        className={styles.glow}
      />
      <p className={styles.quiet}>Habit</p>
      <p className={styles.name}>{name}</p>
      <output style={{ color }} className="mt-0.5 text-[13px]">
        {leftText(done, goal, unit)}
      </output>
      <motion.button
        type="button"
        aria-label={full ? 'Start again' : `Add ${step} ${unit}`}
        whileTap={{ scale: 0.88 }}
        onClick={() => onDoneChange(nextOf(done, goal, step))}
        className={styles.button}
      >
        <WidgetRing value={part} accent={accent} className="size-13">
          <span aria-hidden className={styles.icon}>
            <AnimatePresence initial={false}>
              <motion.span
                key={String(full)}
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
              >
                {full ? <Check strokeWidth={3} /> : icon}
              </motion.span>
            </AnimatePresence>
          </span>
        </WidgetRing>
      </motion.button>
    </Widget>
  );
}
