import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { useId, useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { cn } from '@/registry/core/utils';
import { formatNumber, shownLabels, toHeights } from './area-chart.curve';
import { useMorph } from './area-chart.hook';
import { SeriesCurve, SeriesDot } from './area-chart.series';
import { areaChartStyles as styles } from './area-chart.styles';
import type { AreaChartProps } from './area-chart.types';

const follow = { stiffness: 700, damping: 50 };
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/** Curves over time. Point at a moment, or use the arrow keys, to read its numbers. */
export function AreaChart({
  label,
  labels,
  series,
  format = formatNumber,
  action,
  className,
  ...props
}: AreaChartProps) {
  const id = useId();
  const [chosen, setChosen] = useState<number | null>(null);
  const reducedMotion = useReducedMotion();
  const last = Math.max(0, labels.length - 1);
  const active = chosen === null ? null : Math.min(chosen, last);
  const drawn = useMorph(toHeights(series.map(({ values }) => values)));
  const place = useSpring(1, follow);
  const left = useTransform(place, (now) => `${now * 100}%`);
  const colorOf = (index: number) => series[index]?.color ?? `var(--chart-${(index % 5) + 1})`;
  const amount = (index: number) => {
    const values = series[index]?.values ?? [];
    return active === null ? sum(values) : (values[active] ?? 0);
  };

  function point(index: number) {
    const next = Math.min(last, Math.max(0, index));
    const to = last > 0 ? next / last : 0;
    // The first time it appears where you point, instead of flying in.
    if (active === null || reducedMotion) place.jump(to);
    else place.set(to);
    setChosen(next);
  }

  return (
    <figure {...props} aria-labelledby={id} className={cn(styles.root, className)}>
      <div className={styles.header}>
        <div>
          <figcaption className={styles.title}>
            <span id={id}>{label}</span>
            {active !== null && ` · ${labels[active] ?? ''}`}
          </figcaption>
          <RollingNumber
            value={sum(series.map((_, index) => amount(index)))}
            format={format}
            className={styles.number}
          />
        </div>
        {action}
      </div>
      <ul className={styles.legend}>
        {series.map(({ id: key, label: name }, index) => (
          <li key={key} className={styles.key}>
            <span
              aria-hidden
              style={{ backgroundColor: colorOf(index) }}
              className={styles.swatch}
            />
            {name}
            <span className={styles.amount}>{format(amount(index))}</span>
          </li>
        ))}
      </ul>
      <div className={styles.plot}>
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.svg}>
          {[25, 50, 75].map((y) => (
            <path
              key={y}
              d={`M0,${y}H100`}
              vectorEffect="non-scaling-stroke"
              strokeDasharray="3 5"
              className={styles.grid}
            />
          ))}
          {/* The first one is drawn last, so it lies in front. */}
          {series
            .map(({ id: key }, index) => (
              <SeriesCurve key={key} drawn={drawn} index={index} color={colorOf(index)} />
            ))
            .toReversed()}
        </svg>
        <motion.span
          aria-hidden
          data-shown={active === null ? undefined : ''}
          style={{ left }}
          className={styles.guide}
        />
        {series.map(({ id: key }, index) => (
          <SeriesDot
            key={key}
            drawn={drawn}
            index={index}
            color={colorOf(index)}
            place={place}
            shown={active !== null}
          />
        ))}
        <input
          type="range"
          aria-label={`${label}, point in time`}
          aria-valuetext={`${labels[active ?? last] ?? ''}: ${series
            .map(({ label: name }, index) => `${name} ${format(amount(index))}`)
            .join(', ')}`}
          min={0}
          max={last}
          value={active ?? last}
          onChange={(event) => point(event.target.valueAsNumber)}
          onFocus={(event) => {
            if (event.target.matches(':focus-visible')) point(active ?? last);
          }}
          onBlur={() => setChosen(null)}
          onPointerMove={(event) => {
            const { left: start, width } = event.currentTarget.getBoundingClientRect();
            point(Math.round(((event.clientX - start) / (width || 1)) * last));
          }}
          onPointerLeave={() => setChosen(null)}
          className={styles.slider}
        />
      </div>
      <div aria-hidden className={styles.axis}>
        {shownLabels(labels.length).map((index) => (
          <span key={index}>{labels[index]}</span>
        ))}
      </div>
    </figure>
  );
}
