import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { Widget, WidgetRing } from '@/registry/core/widget';
import { distanceOf } from './trip-widget.logic';
import { tripWidgetStyles as styles } from './trip-widget.styles';
import type { TripWidgetProps } from './trip-widget.types';

const format = (meters: number) => distanceOf(meters).text;

export function TripWidget({
  label,
  icon,
  distance,
  total,
  facts,
  tone = 'graphite',
  className,
  ...props
}: TripWidgetProps) {
  const part = total > 0 ? Math.min(1, distance / total) : 0;
  return (
    <Widget {...props} tone={tone} aria-label={label} className={cn(styles.root, className)}>
      <div className={styles.head}>
        {icon && (
          <span aria-hidden className={styles.icon}>
            {icon}
          </span>
        )}
        <p className={styles.distance}>
          <RollingNumber value={distance} format={format} />
          <span className={styles.unit}>{distanceOf(distance).unit}</span>
        </p>
        <WidgetRing value={part} accent="orange" className={styles.ring}>
          <span className={styles.percent}>{Math.round(part * 100)}%</span>
        </WidgetRing>
      </div>
      <dl className={styles.facts}>
        {facts.map(({ label: name, value }) => (
          <div key={name}>
            <dt className={styles.name}>{name}</dt>
            <dd className={styles.value}>{value}</dd>
          </div>
        ))}
      </dl>
    </Widget>
  );
}
