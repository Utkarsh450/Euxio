import { motion } from 'motion/react';
import { formatDay, monthOf, weeksOf, type IsoDay } from '@/registry/core/dates';
import { cn } from '@/registry/core/utils';
import { tint } from './event-calendar.days';
import { eventCalendarStyles as styles } from './event-calendar.styles';
import type { CalendarEvent } from './event-calendar.types';

interface EventMonthProps {
  /** Any day in the month. */
  month: IsoDay;
  today: IsoDay | undefined;
  opened: IsoDay | null;
  events: ReadonlyMap<IsoDay, readonly CalendarEvent[]>;
  weekStartsOn: number;
  locale: string;
  flightId: string;
  onOpen: (day: IsoDay) => void;
}

/** A plain table. Only days with something on them are buttons. */
export function EventMonth({
  month,
  today,
  opened,
  events,
  weekStartsOn,
  locale,
  flightId,
  onOpen,
}: EventMonthProps) {
  const weeks = weeksOf(month, weekStartsOn);

  function dayOf(date: IsoDay) {
    if (monthOf(date) !== monthOf(month)) return null;
    const number = Number(date.slice(8));
    const list = events.get(date);
    const isToday = date === today;
    if (!list) {
      return (
        <span
          aria-current={isToday ? 'date' : undefined}
          className={cn(styles.plain, isToday && styles.today)}
        >
          {number}
        </span>
      );
    }
    return (
      <button
        type="button"
        data-day={date}
        aria-current={isToday ? 'date' : undefined}
        aria-label={`${number} ${formatDay(date, locale, { month: 'long' })}, ${list.map(({ title }) => title).join(', ')}`}
        onClick={() => onOpen(date)}
        className={styles.day}
      >
        {/* This square of paper is what grows into the card. */}
        {opened !== date && (
          <motion.span
            layoutId={`${flightId}${date}`}
            style={{ borderRadius: 12, backgroundColor: tint(list[0]?.color ?? '', 18) }}
            className={styles.paper}
          />
        )}
        <span className={styles.number}>{number}</span>
        <span className={styles.dots}>
          {list.slice(0, 3).map(({ id, color }) => (
            <span key={id} style={{ backgroundColor: color }} className={styles.dot} />
          ))}
        </span>
      </button>
    );
  }

  return (
    <table
      aria-label={formatDay(month, locale, { month: 'long', year: 'numeric' })}
      className={styles.table}
    >
      <thead>
        <tr>
          {weeks[0]?.map((date) => (
            <th
              key={date}
              scope="col"
              abbr={formatDay(date, locale, { weekday: 'long' })}
              className={styles.weekday}
            >
              {formatDay(date, locale, { weekday: 'short' })}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((date) => (
              <td key={date} className={styles.cell}>
                {dayOf(date)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
