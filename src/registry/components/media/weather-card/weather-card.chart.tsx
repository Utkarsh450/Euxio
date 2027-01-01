import { motion } from 'motion/react';
import { clockOf, curveOf, heightOf } from './weather-card.math';
import { weatherCardStyles as styles } from './weather-card.styles';

interface ChartProps {
  temperatures: readonly number[];
  low: number;
  high: number;
  hour: number;
  onHourChange: (hour: number) => void;
}

/** The day as a line. An invisible slider on top lets every kind of input move through it. */
export function DayChart({ temperatures, low, high, hour, onHourChange }: ChartProps) {
  const heights = temperatures.map((value) => heightOf(value, low, high));
  const line = curveOf(heights);
  const left = `${(hour / 23) * 100}%`;
  return (
    <div className={styles.chart}>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.svg}>
        <motion.path
          initial={false}
          animate={{ d: `${line} L100,100 L0,100 Z` }}
          className={styles.area}
        />
        <motion.path
          initial={false}
          animate={{ d: line }}
          vectorEffect="non-scaling-stroke"
          className={styles.line}
        />
      </svg>
      <span aria-hidden style={{ left }} className={styles.guide} />
      <motion.span
        aria-hidden
        data-point=""
        style={{ left }}
        initial={false}
        animate={{ top: `${heights[hour] ?? 50}%` }}
        className={styles.point}
      />
      <input
        type="range"
        aria-label="Time of day"
        aria-valuetext={`${clockOf(hour)}, ${Math.round(temperatures[hour] ?? 0)} degrees`}
        min={0}
        max={23}
        value={hour}
        onChange={(event) => onHourChange(event.target.valueAsNumber)}
        className={styles.scrub}
      />
    </div>
  );
}
