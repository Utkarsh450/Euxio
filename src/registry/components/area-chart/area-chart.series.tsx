import { motion, useTransform, type MotionValue } from 'motion/react';
import { useId } from 'react';
import { areaPath, heightAt, linePath } from './area-chart.curve';
import { areaChartStyles as styles } from './area-chart.styles';

interface SeriesProps {
  drawn: MotionValue<number[][]>;
  index: number;
  color: string;
}

/** One curve and the light under it. */
export function SeriesCurve({ drawn, index, color }: SeriesProps) {
  const id = useId();
  const line = useTransform(drawn, (all) => linePath(all[index] ?? []));
  const area = useTransform(drawn, (all) => areaPath(all[index] ?? []));
  return (
    <g data-series={index}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.45" />
          <stop offset="0.55" stopColor={color} stopOpacity="0.12" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path d={area} fill={`url(#${id})`} />
      <motion.path
        d={line}
        stroke={color}
        vectorEffect="non-scaling-stroke"
        className={styles.line}
      />
    </g>
  );
}

interface SeriesDotProps extends SeriesProps {
  /** From 0 at the start to 1 at the end. */
  place: MotionValue<number>;
  shown: boolean;
}

/** Rides along the curve, also between two points. */
export function SeriesDot({ drawn, index, color, place, shown }: SeriesDotProps) {
  const top = useTransform(() => `${(1 - heightAt(drawn.get()[index] ?? [], place.get())) * 100}%`);
  const left = useTransform(place, (now) => `${now * 100}%`);
  return (
    <motion.span
      data-dot={index}
      data-shown={shown ? '' : undefined}
      style={{ top, left, backgroundColor: color, color }}
      className={styles.dot}
    />
  );
}
