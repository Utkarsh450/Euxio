import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useId, useRef, type Ref } from 'react';
import { formatDay, type IsoDay } from '@/registry/core/dates';
import { tint } from './event-calendar.days';
import { eventCalendarStyles as styles } from './event-calendar.styles';
import type { CalendarEvent } from './event-calendar.types';

interface EventCardProps {
  ref: Ref<HTMLDialogElement>;
  day: IsoDay;
  events: readonly CalendarEvent[];
  locale: string;
  flightId: string;
  onClose: () => void;
}

export function EventCard({ ref, day, events, locale, flightId, onClose }: EventCardProps) {
  const id = useId();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus({ preventScroll: true }), []);

  return (
    <dialog ref={ref} open aria-labelledby={id} className={styles.card}>
      <motion.span
        aria-hidden
        layoutId={`${flightId}${day}`}
        data-sheet=""
        style={{ borderRadius: 24, backgroundColor: tint(events[0]?.color ?? '', 18) }}
        className={styles.sheet}
      />
      {/* Only the paper changes its shape, so the text is never stretched. */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={styles.body}
      >
        <p id={id} className={styles.date}>
          {formatDay(day, locale, { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <button
          ref={close}
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={styles.close}
        >
          <X aria-hidden className="size-4" />
        </button>
        <ul className={styles.events}>
          {events.map(({ id: key, title, text, icon, color }) => (
            <li key={key} className={styles.event}>
              {icon && (
                <span aria-hidden style={{ backgroundColor: color }} className={styles.icon}>
                  {icon}
                </span>
              )}
              <span>
                <span className={`block ${styles.title}`}>{title}</span>
                {text && <span className={`block ${styles.text}`}>{text}</span>}
              </span>
            </li>
          ))}
        </ul>
      </motion.div>
    </dialog>
  );
}
