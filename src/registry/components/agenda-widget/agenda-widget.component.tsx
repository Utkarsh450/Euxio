import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { lineAt, timeText } from './agenda-widget.logic';
import { agendaWidgetStyles as styles, row } from './agenda-widget.styles';
import type { AgendaWidgetProps } from './agenda-widget.types';

export function AgendaWidget({
  weekday,
  day,
  events,
  now,
  tone = 'paper',
  className,
  ...props
}: AgendaWidgetProps) {
  const line = lineAt(events, now);
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`${weekday}, the ${day}`}
      className={cn(styles.root, className)}
    >
      <div className={styles.date}>
        <p className={styles.quiet}>{weekday}</p>
        <p className={styles.day}>{day}</p>
        <p className={styles.count}>
          <strong>{events.length}</strong> events
        </p>
      </div>
      <div className="relative flex min-w-0 flex-1 flex-col justify-center">
        <div className="relative">
          <ol className={styles.list}>
            {events.map(({ id, title, from, to }, index) => {
              const isOn = line.isOn && line.index === index;
              return (
                <li
                  key={id}
                  className={cn(
                    styles.event,
                    tone === 'paper' ? 'bg-neutral-950 text-white' : 'bg-white/10',
                    isOn && styles.on,
                  )}
                >
                  <span className={styles.title}>{title}</span>
                  <span className={styles.time}>
                    {timeText(from)} to {timeText(to)}
                    {isOn && <span className="sr-only">, now</span>}
                  </span>
                </li>
              );
            })}
          </ol>
          {events.length > 0 && (
            <motion.span
              aria-hidden
              data-line=""
              initial={false}
              animate={{ y: line.index * (row.height + row.gap) + line.part * row.height }}
              className={styles.line}
            >
              <span className={styles.dot} />
            </motion.span>
          )}
        </div>
      </div>
    </Widget>
  );
}
