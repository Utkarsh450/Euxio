import { motion } from 'motion/react';
import { capturePointer } from '@/registry/core/pointer';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { useRuler } from './time-scrubber.hook';
import { timeScrubberStyles as styles } from './time-scrubber.styles';
import { formatTime, hourLabel, hourTicks, PIXELS_PER_MINUTE } from './time-scrubber.time';
import type { TimeScrubberProps } from './time-scrubber.types';

/** Drag or throw the ruler to choose a time. It always stops on a real choice. */
export function TimeScrubber({
  value,
  onValueChange,
  label = 'Time',
  step = 15,
  min = 0,
  max = 1439,
  format = '12h',
  disabled = false,
  className,
  ...props
}: TimeScrubberProps) {
  const range = { min, max, step };
  const ruler = useRuler(value, onValueChange, range);
  const { clock, period } = formatTime(value, format);
  const firstHour = Math.floor(min / 60);
  const hours = Array.from(
    { length: Math.floor(max / 60) - firstHour + 1 },
    (_, index) => firstHour + index,
  );

  return (
    <div {...props} className={cn(styles.root, disabled && styles.disabled, className)}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={period ? `${clock} ${period}` : clock}
        onChange={(event) => ruler.choose(event.target.valueAsNumber)}
        className="sr-only"
      />
      <div aria-hidden className={styles.time}>
        <RollingNumber
          value={ruler.shown}
          format={(minutes) => formatTime(minutes, format).clock}
          className={styles.clock}
        />
        {format === '12h' && (
          <span className={styles.period}>{formatTime(ruler.shown, format).period}</span>
        )}
      </div>
      <div
        aria-hidden
        data-ruler=""
        className={styles.ruler}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          capturePointer(event.currentTarget, event.pointerId);
          ruler.grab(event.clientX);
        }}
        onPointerMove={(event) => ruler.move(event.clientX)}
        onPointerUp={ruler.letGo}
        onPointerCancel={ruler.letGo}
      >
        <motion.div style={{ x: ruler.x }} className={styles.track}>
          {hours.map((hour) => (
            <div
              key={hour}
              style={{ left: hour * 60 * PIXELS_PER_MINUTE - 1 }}
              className={styles.hour}
            >
              <svg width={60 * PIXELS_PER_MINUTE} height={24} className={styles.ticks}>
                <path d={hourTicks(hour, range)} />
              </svg>
              {hour * 60 >= min && <span className={styles.label}>{hourLabel(hour, format)}</span>}
            </div>
          ))}
        </motion.div>
        <span className={styles.needle} />
      </div>
    </div>
  );
}
