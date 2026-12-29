import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { addDays, addMonths, formatDay, monthOf, todayFor } from '@/registry/core/dates';
import { useCalendarView } from './date-picker.hook';
import { CalendarMonth } from './date-picker.month';
import { datePickerStyles as styles } from './date-picker.styles';
import type { DatePickerProps, IsoDay } from './date-picker.types';

type Shared = 'value' | 'min' | 'max' | 'isUnavailable';
interface CalendarProps extends Pick<DatePickerProps, Shared> {
  weekStartsOn: number;
  locale: string;
  onChoose: (day: IsoDay | null) => void;
}

const slide = {
  from: (direction: number) => ({ x: `${direction * 100}%`, opacity: 0 }),
  here: { x: '0%', opacity: 1 },
  to: (direction: number) => ({ x: `${direction * -100}%`, opacity: 0 }),
};

/** The month with its buttons. Months slide in the direction you go. */
export function Calendar({
  value,
  min,
  max,
  isUnavailable,
  weekStartsOn,
  locale,
  onChoose,
}: CalendarProps) {
  const [today] = useState(() => todayFor(new Date()));
  const { day, direction, focusDay, goTo } = useCalendarView(value ?? today, min, max);
  const transition = useReducedMotion() ? instant : spring;
  const firstDay = `${monthOf(day)}-01`;
  const isDisabled = (date: IsoDay) =>
    (min !== undefined && date < min) ||
    (max !== undefined && date > max) ||
    (isUnavailable?.(date) ?? false);

  return (
    <>
      <div className={styles.header}>
        <button
          type="button"
          aria-label="Previous month"
          disabled={min !== undefined && addDays(firstDay, -1) < min}
          onClick={() => goTo(addMonths(day, -1), false)}
          className={styles.arrow}
        >
          <ChevronLeft aria-hidden className={styles.arrowIcon} />
        </button>
        <span aria-live="polite" className={styles.title}>
          {formatDay(day, locale, { month: 'long', year: 'numeric' })}
        </span>
        <button
          type="button"
          aria-label="Next month"
          disabled={max !== undefined && addMonths(firstDay, 1) > max}
          onClick={() => goTo(addMonths(day, 1), false)}
          className={styles.arrow}
        >
          <ChevronRight aria-hidden className={styles.arrowIcon} />
        </button>
      </div>
      <div className={styles.window}>
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={monthOf(day)}
            custom={direction}
            variants={slide}
            initial="from"
            animate="here"
            exit="to"
            transition={transition}
            className={styles.month}
          >
            <CalendarMonth
              day={day}
              value={value}
              today={today}
              focusDay={focusDay}
              weekStartsOn={weekStartsOn}
              locale={locale}
              isDisabled={isDisabled}
              onMove={(next) => goTo(next, true)}
              onChoose={onChoose}
            />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className={styles.footer}>
        <button
          type="button"
          disabled={value === null}
          onClick={() => onChoose(null)}
          className={styles.action}
        >
          Clear
        </button>
        <button
          type="button"
          disabled={isDisabled(today)}
          onClick={() => onChoose(today)}
          className={styles.action}
        >
          Today
        </button>
      </div>
    </>
  );
}
