import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useEffect, useId, useRef, useState } from 'react';
import { addMonths, formatDay, type IsoDay } from '@/registry/core/dates';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { EventCard } from './event-calendar.card';
import { groupByDay } from './event-calendar.days';
import { EventMonth } from './event-calendar.month';
import { eventCalendarStyles as styles } from './event-calendar.styles';
import type { EventCalendarProps } from './event-calendar.types';

export function EventCalendar({
  events,
  defaultMonth,
  today,
  weekStartsOn = 1,
  locale = 'en-US',
  className,
  ...props
}: EventCalendarProps) {
  const id = useId();
  const [month, setMonth] = useState(defaultMonth);
  const [opened, setOpened] = useState<IsoDay | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  /** The day that gets the focus back when its card closes. */
  const returnTo = useRef<IsoDay | null>(null);
  const reducedMotion = useReducedMotion();
  const byDay = groupByDay(events);
  const list = opened === null ? undefined : byDay.get(opened);

  function close(withFocus = true) {
    returnTo.current = withFocus ? opened : null;
    setOpened(null);
  }
  useDismiss(opened !== null, card, (reason) => close(reason === 'escape'));

  useEffect(() => {
    if (opened !== null || returnTo.current === null) return;
    root.current?.querySelector<HTMLElement>(`[data-day="${returnTo.current}"]`)?.focus();
    returnTo.current = null;
  }, [opened]);

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <div {...props} ref={root} className={cn(styles.root, className)}>
        <motion.div
          inert={opened !== null}
          initial={false}
          animate={{ opacity: opened === null ? 1 : 0.3 }}
        >
          <div className={styles.header}>
            <p aria-live="polite" className={styles.month}>
              {formatDay(month, locale, { month: 'long', year: 'numeric' })}
            </p>
            <div className={styles.arrows}>
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setMonth(addMonths(month, -1))}
                className={styles.arrow}
              >
                <ChevronLeft aria-hidden className="size-5" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setMonth(addMonths(month, 1))}
                className={styles.arrow}
              >
                <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          </div>
          <EventMonth
            month={month}
            today={today}
            opened={opened}
            events={byDay}
            weekStartsOn={weekStartsOn}
            locale={locale}
            flightId={id}
            onOpen={setOpened}
          />
        </motion.div>
        {opened !== null && list && (
          <EventCard
            key={opened}
            ref={card}
            day={opened}
            events={list}
            locale={locale}
            flightId={id}
            onClose={() => close()}
          />
        )}
      </div>
    </MotionConfig>
  );
}
