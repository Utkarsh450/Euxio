import { motion, MotionConfig, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { CohortLines } from './cohort-chart.lines';
import { columnsOf, levelOf, moveCell, type Cell } from './cohort-chart.math';
import { cohortChartStyles as styles, heat } from './cohort-chart.styles';
import type { CohortChartProps } from './cohort-chart.types';
import { describeCell } from './cohort-chart.words';

export function CohortChart({
  label,
  cohorts,
  unit = 'month',
  className,
  ...props
}: CohortChartProps) {
  const id = useId();
  const table = useRef<HTMLTableElement>(null);
  const [active, setActive] = useState<Cell | null>(null);
  /** The one cell in the Tab order. */
  const [stop, setStop] = useState<Cell>({ row: 0, column: 0 });
  const reducedMotion = useReducedMotion();
  const columns = columnsOf(cohorts);
  const all = cohorts.flatMap(({ values }) => values);
  const low = Math.min(...all);
  const high = Math.max(...all);
  const { headline, detail } = describeCell(cohorts, active, unit);

  function moveWithKeys(event: KeyboardEvent, from: Cell) {
    const next = moveCell(event.key, from, cohorts);
    if (!next) return;
    event.preventDefault();
    table.current?.querySelector<HTMLElement>(`[data-cell="${next.row}-${next.column}"]`)?.focus();
  }

  return (
    <MotionConfig transition={reducedMotion ? instant : spring}>
      <figure {...props} aria-labelledby={id} className={cn(styles.root, className)}>
        <figcaption id={id} className={styles.label}>
          {label}
        </figcaption>
        <p className={styles.headline}>{headline}</p>
        <p className={styles.detail}>{detail}</p>
        <table
          ref={table}
          aria-labelledby={id}
          onPointerLeave={() => setActive(null)}
          className={styles.table}
        >
          <colgroup>
            <col className="w-14" />
            <col className="w-11" />
          </colgroup>
          <thead>
            <tr aria-hidden>
              <td colSpan={columns + 2} className={styles.plot}>
                <div className={styles.lines}>
                  <CohortLines
                    cohorts={cohorts}
                    columns={columns}
                    low={low}
                    high={high}
                    active={active}
                  />
                </div>
              </td>
            </tr>
            <tr>
              <th scope="col" className={styles.corner}>
                Joined
              </th>
              <th scope="col" className={styles.people}>
                People
              </th>
              {Array.from({ length: columns }, (_, column) => (
                <th
                  key={column}
                  scope="col"
                  abbr={`${unit} ${column + 1}`}
                  className={cn(styles.column, active?.column === column && styles.strong)}
                >
                  {column + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((cohort, row) => (
              <tr key={cohort.id}>
                <th
                  scope="row"
                  className={cn(styles.rowName, active?.row === row && styles.strong)}
                >
                  {cohort.label}
                </th>
                <td className={styles.people}>{cohort.size.toLocaleString('en-US')}</td>
                {cohort.values.map((value, column) => {
                  const cell = { row, column };
                  const isActive = active?.row === row && active.column === column;
                  return (
                    <td key={`${cohort.id}-${column + 1}`} className={styles.cell}>
                      <button
                        type="button"
                        data-cell={`${row}-${column}`}
                        tabIndex={stop.row === row && stop.column === column ? 0 : -1}
                        aria-label={`${Math.round(value)}%, ${cohort.label}, ${unit} ${column + 1}`}
                        onKeyDown={(event) => moveWithKeys(event, cell)}
                        onFocus={() => {
                          setStop(cell);
                          setActive(cell);
                        }}
                        onBlur={() => setActive(null)}
                        onPointerEnter={() => setActive(cell)}
                        onClick={() => setActive(cell)}
                        className={cn(styles.button, heat[levelOf(value, low, high, heat.length)])}
                      >
                        {Math.round(value)}
                      </button>
                      {isActive && (
                        <motion.span
                          aria-hidden
                          layoutId={`${id}-ring`}
                          data-ring=""
                          style={{ borderRadius: 8 }}
                          className={styles.ring}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        <div aria-hidden className={styles.legend}>
          {Math.round(low)}%
          <span className={styles.scale}>
            {heat.map((color) => (
              <span key={color} className={cn(styles.step, color)} />
            ))}
          </span>
          {Math.round(high)}% stayed
        </div>
      </figure>
    </MotionConfig>
  );
}
