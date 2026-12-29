import { useEffect, useRef, type KeyboardEvent } from 'react';
import { cn } from '@/registry/core/utils';
import { dayForKey, formatDay, monthOf, weeksOf } from '@/registry/core/dates';
import { datePickerStyles as styles } from './date-picker.styles';
import type { IsoDay } from './date-picker.types';

interface CalendarMonthProps {
  day: IsoDay;
  value: IsoDay | null;
  today: IsoDay;
  focusDay: boolean;
  weekStartsOn: number;
  locale: string;
  isDisabled: (day: IsoDay) => boolean;
  onMove: (day: IsoDay) => void;
  onChoose: (day: IsoDay) => void;
}

const full = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } as const;

/** One month as a grid. Only one day is in the Tab order, and the arrow keys move between days. */
export function CalendarMonth({
  day,
  value,
  today,
  focusDay,
  weekStartsOn,
  locale,
  isDisabled,
  onMove,
  onChoose,
}: CalendarMonthProps) {
  const weeks = weeksOf(day, weekStartsOn);
  const table = useRef<HTMLTableElement>(null);

  useEffect(() => {
    // Scrolling to it would push the sliding month out of place.
    if (focusDay) {
      table.current
        ?.querySelector<HTMLElement>(`[data-day="${day}"]`)
        ?.focus({ preventScroll: true });
    }
  }, [day, focusDay]);

  function moveWithKeys(event: KeyboardEvent, from: IsoDay) {
    const next = dayForKey(from, event, weekStartsOn);
    if (!next) return;
    event.preventDefault();
    onMove(next);
  }

  return (
    <table
      ref={table}
      role="grid"
      aria-label={formatDay(day, locale, { month: 'long', year: 'numeric' })}
      className={styles.table}
    >
      <thead>
        <tr>
          {weeks[0]?.map((name) => (
            <th
              key={name}
              scope="col"
              abbr={formatDay(name, locale, { weekday: 'long' })}
              className={styles.weekday}
            >
              {formatDay(name, locale, { weekday: 'short' })}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]}>
            {week.map((date) => (
              <td key={date} aria-selected={date === value} className={styles.cell}>
                <button
                  data-day={date}
                  type="button"
                  tabIndex={date === day ? 0 : -1}
                  aria-label={formatDay(date, locale, full)}
                  aria-current={date === today ? 'date' : undefined}
                  aria-disabled={isDisabled(date)}
                  onKeyDown={(event) => moveWithKeys(event, date)}
                  onClick={() => {
                    if (!isDisabled(date)) onChoose(date);
                  }}
                  className={cn(
                    styles.day,
                    monthOf(date) !== monthOf(day) && styles.outside,
                    date === today && styles.today,
                    date === value && styles.selected,
                  )}
                >
                  {Number(date.slice(8))}
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
