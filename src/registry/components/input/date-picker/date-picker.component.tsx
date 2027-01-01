import { CalendarDays } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { Calendar } from './date-picker.calendar';
import { formatDay } from '@/registry/core/dates';
import { datePickerStyles as styles } from './date-picker.styles';
import type { DatePickerProps } from './date-picker.types';

const short = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' } as const;

/** A button that opens a calendar. Every day can be reached with the keyboard. */
export function DatePicker({
  value,
  onValueChange,
  label = 'Date',
  placeholder = 'Pick a date',
  min,
  max,
  isUnavailable,
  weekStartsOn = 1,
  locale = 'en-US',
  align = 'start',
  disabled = false,
  className,
  ...props
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const popupId = useId();
  const reducedMotion = useReducedMotion();
  const text = value ? formatDay(value, locale, short) : placeholder;

  useDismiss(open, root, (reason) => {
    setOpen(false);
    if (reason === 'escape') trigger.current?.focus();
  });

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        aria-label={`${label}: ${text}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        onClick={() => setOpen(!open)}
        className={styles.trigger}
      >
        <CalendarDays aria-hidden className={styles.triggerIcon} />
        {text}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={popupId}
            role="dialog"
            aria-label={label}
            initial={{ opacity: 0, scale: 0.94, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0, pointerEvents: 'auto' }}
            exit={{ opacity: 0, scale: 0.96, y: -4, pointerEvents: 'none' }}
            transition={reducedMotion ? instant : spring}
            className={cn(styles.popup, styles[align])}
          >
            <Calendar
              value={value}
              weekStartsOn={weekStartsOn}
              locale={locale}
              {...(min && { min })}
              {...(max && { max })}
              {...(isUnavailable && { isUnavailable })}
              onChoose={(day) => {
                onValueChange(day);
                setOpen(false);
                trigger.current?.focus();
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
