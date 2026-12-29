import { motion } from 'motion/react';
import { averageAt, lineOf, type Cell } from './cohort-chart.math';
import { cohortChartStyles as styles } from './cohort-chart.styles';
import type { Cohort } from './cohort-chart.types';

interface CohortLinesProps {
  cohorts: readonly Cohort[];
  columns: number;
  low: number;
  high: number;
  active: Cell | null;
}

/** The same numbers as lines. Each point is right above its column. */
export function CohortLines({ cohorts, columns, low, high, active }: CohortLinesProps) {
  const path = (values: readonly number[]) => lineOf(values, columns, low, high);
  const averages = Array.from({ length: columns }, (_, column) => averageAt(cohorts, column));
  const chosen = active && cohorts[active.row];
  return (
    <>
      <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className={styles.svg}>
        {cohorts.map(({ id, values }) => (
          <path
            key={id}
            d={path(values)}
            vectorEffect="non-scaling-stroke"
            className={styles.line}
          />
        ))}
        <path d={path(averages)} vectorEffect="non-scaling-stroke" className={styles.average} />
        {chosen && (
          <path
            d={path(chosen.values)}
            vectorEffect="non-scaling-stroke"
            className={styles.chosen}
          />
        )}
      </svg>
      <motion.span
        aria-hidden
        data-guide=""
        initial={false}
        animate={{
          left: `${(((active?.column ?? columns - 1) + 0.5) / columns) * 100}%`,
          opacity: active ? 1 : 0,
        }}
        className={styles.guide}
      />
    </>
  );
}
