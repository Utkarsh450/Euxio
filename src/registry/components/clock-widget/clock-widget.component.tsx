import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { useNow, Widget } from '@/registry/core/widget';
import { freePlace, handsOf, timeIn } from './clock-widget.logic';
import { clockWidgetStyles as styles } from './clock-widget.styles';
import type { ClockWidgetProps } from './clock-widget.types';

const ticks = Array.from({ length: 12 }, (_, index) => index);
const middle = { transformBox: 'view-box', transformOrigin: '50px 50px' } as const;
/** Each second lands with a tiny swing, like a real clock. */
const swing = { type: 'spring', stiffness: 520, damping: 17 } as const;

export function ClockWidget({
  timeZone,
  city,
  tone = 'ink',
  className,
  ...props
}: ClockWidgetProps) {
  const now = useNow();
  const time = timeIn(now ?? 0, timeZone);
  const hands = now === null ? { hour: 304, minute: 54, second: 0 } : handsOf(time);
  const text = `${String(time.hours).padStart(2, '0')}:${String(time.minutes).padStart(2, '0')}`;
  return (
    <Widget
      {...props}
      tone={tone}
      shape="circle"
      aria-label={city ? `Clock, ${city}` : 'Clock'}
      className={cn(styles.root, className)}
    >
      {now !== null && <time className="sr-only">{text}</time>}
      <svg aria-hidden viewBox="0 0 100 100" className={styles.face}>
        {ticks.map((tick) => (
          <line
            key={tick}
            x1="50"
            x2="50"
            y1="7"
            y2="12.5"
            transform={`rotate(${tick * 30} 50 50)`}
            strokeLinecap="round"
            className={styles.tick}
          />
        ))}
        <motion.line
          x1="50"
          x2="50"
          y1="50"
          y2="27"
          strokeWidth="4.6"
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: hands.hour }}
          style={middle}
          className={styles.hand}
        />
        <motion.line
          x1="50"
          x2="50"
          y1="50"
          y2="15"
          strokeWidth="2.4"
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: hands.minute }}
          style={middle}
          className={styles.hand}
        />
        <motion.line
          data-second=""
          x1="50"
          x2="50"
          y1="59"
          y2="12"
          strokeWidth="0.9"
          strokeLinecap="round"
          initial={false}
          animate={{ rotate: hands.second }}
          transition={swing}
          style={middle}
          className={styles.second}
        />
        <circle cx="50" cy="50" r="2" className={styles.middle} />
      </svg>
      {city && (
        <p aria-hidden className={cn(styles.city, styles[freePlace(hands.hour, hands.minute)])}>
          {city}
        </p>
      )}
    </Widget>
  );
}
