import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { useNow, Widget } from '@/registry/core/widget';
import { aheadOf, dayAt, differenceText } from './world-time.logic';
import { worldTimeStyles as styles } from './world-time.styles';
import type { WorldTimeProps } from './world-time.types';

export function WorldTime({ city, timeZone, tone = 'paper', className, ...props }: WorldTimeProps) {
  const now = useNow();
  const day = now === null ? { text: '––:––', part: 0 } : dayAt(now, timeZone);
  const [hours, minutes] = day.text.split(':');
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`Time in ${city}`}
      className={cn(styles.root, className)}
    >
      <span aria-hidden className={styles.glow} />
      <p className={styles.city}>{city}</p>
      <p className={styles.quiet}>
        {now === null
          ? ' '
          : new Intl.DateTimeFormat('en-US', {
              timeZone,
              weekday: 'short',
              month: 'short',
              day: 'numeric',
            }).format(now)}
      </p>
      <div aria-hidden className={styles.day}>
        <motion.span initial={false} animate={{ scaleX: day.part }} className={styles.over} />
        <motion.span
          data-sun=""
          initial={false}
          animate={{ left: `${day.part * 100}%` }}
          className={styles.sun}
        />
      </div>
      <div className={styles.foot}>
        <time className={styles.time}>
          {hours}
          <span className={styles.colon}>:</span>
          {minutes}
        </time>
        {now !== null && (
          <span className={styles.badge}>
            {differenceText(aheadOf(now, timeZone) - aheadOf(now))}
          </span>
        )}
      </div>
    </Widget>
  );
}
