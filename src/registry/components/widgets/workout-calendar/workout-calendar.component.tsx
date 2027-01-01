import { motion } from 'motion/react';
import { springy } from '@/registry/core/motion';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { monthOf, toggled } from './workout-calendar.logic';
import { workoutCalendarStyles as styles } from './workout-calendar.styles';
import type { WorkoutCalendarProps } from './workout-calendar.types';

const week = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export function WorkoutCalendar({
  title,
  year,
  month,
  done,
  onDoneChange,
  today,
  tone = 'graphite',
  className,
  ...props
}: WorkoutCalendarProps) {
  const { empty, days, name } = monthOf(year, month);
  const strong = 'text-black';
  return (
    <Widget {...props} tone={tone} aria-label={title} className={cn(styles.root, className)}>
      <div className={styles.head}>
        <div>
          <p className={styles.month}>
            {name} {year}
          </p>
          <p className={styles.title}>{title}</p>
        </div>
        <p className={styles.count}>
          <RollingNumber value={done.length} className={cn(styles.number, 'inline-flex')} />
          <span className="sr-only"> workouts</span>
        </p>
      </div>
      <div className={styles.grid}>
        {week.map((day) => (
          <span key={day} aria-hidden className={styles.week}>
            {day}
          </span>
        ))}
        {days.map((day) => {
          const isDone = done.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-label={`${name} ${day}`}
              aria-pressed={isDone}
              aria-current={day === today ? 'date' : undefined}
              onClick={() => onDoneChange(toggled(done, day))}
              style={day === 1 ? { gridColumnStart: empty + 1 } : undefined}
              className={cn(styles.day, day === today && styles.today, isDone && strong)}
            >
              <motion.span
                aria-hidden
                initial={false}
                animate={{ scale: isDone ? 1 : 0 }}
                transition={springy}
                className={styles.fill}
              />
              {day}
            </button>
          );
        })}
      </div>
    </Widget>
  );
}
