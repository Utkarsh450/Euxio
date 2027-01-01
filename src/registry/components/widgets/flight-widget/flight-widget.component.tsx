import { AirplaneIcon } from '@phosphor-icons/react/dist/csr/Airplane';
import { motion } from 'motion/react';
import { cn } from '@/registry/core/utils';
import { Widget } from '@/registry/core/widget';
import { arrivalText } from './flight-widget.logic';
import { flightWidgetStyles as styles } from './flight-widget.styles';
import type { FlightStop, FlightWidgetProps } from './flight-widget.types';

function Stop({ code, city, time, className }: FlightStop & { className?: string }) {
  return (
    <p className={className}>
      <span className={styles.city}>{time}</span>
      <span className={styles.code}>{code}</span>
      <span className={styles.city}>{city}</span>
    </p>
  );
}

export function FlightWidget({
  from,
  to,
  progress,
  minutes,
  tone = 'graphite',
  className,
  ...props
}: FlightWidgetProps) {
  const part = Math.min(1, Math.max(0, progress));
  return (
    <Widget
      {...props}
      tone={tone}
      aria-label={`Flight from ${from.city} to ${to.city}`}
      className={cn(styles.root, className)}
    >
      <p className={styles.quiet}>Arrival in</p>
      <p className={styles.left}>{arrivalText(part, minutes)}</p>
      <div aria-hidden className={styles.way}>
        <div className={styles.line}>
          <motion.div initial={false} animate={{ scaleX: part }} className={styles.done} />
        </div>
        <motion.span
          data-plane=""
          initial={false}
          animate={{ left: `${8 + part * 84}%` }}
          className={styles.plane}
        >
          <AirplaneIcon weight="fill" className="size-5 rotate-90" />
        </motion.span>
      </div>
      <div className={styles.stops}>
        <Stop {...from} />
        <Stop {...to} className={styles.end} />
      </div>
    </Widget>
  );
}
