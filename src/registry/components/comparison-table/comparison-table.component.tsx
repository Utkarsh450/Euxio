import { useInView, useReducedMotion } from 'motion/react';
import { useId, useRef, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { differing } from './comparison-table.rows';
import { comparisonTableStyles as styles } from './comparison-table.styles';
import type { ComparisonTableProps } from './comparison-table.types';
import { ComparisonValue } from './comparison-table.value';

/** A real table. Where it is narrow, it shows yours beside one other, and people pick which. */
export function ComparisonTable({
  columns,
  rows,
  caption,
  onlyDifferences = false,
  className,
  ...props
}: ComparisonTableProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, { once: true, amount: 0.15 });
  const still = useReducedMotion() ?? false;
  const [ours, ...others] = columns;
  const [choice, setChoice] = useState(others[0]?.id);
  const picked = others.some((column) => column.id === choice) ? choice : others[0]?.id;
  const shown = onlyDifferences ? differing(rows, columns) : rows;
  const look = (column: string) =>
    cn(
      column === ours?.id && styles.ours,
      column !== ours?.id && column !== picked && styles.waiting,
    );

  return (
    <div {...props} ref={root} className={cn(styles.root, className)}>
      {others.length > 1 && (
        <div className={styles.picker}>
          <label htmlFor={id}>Compare with</label>
          <select
            id={id}
            value={picked}
            onChange={(event) => setChoice(event.target.value)}
            className={styles.select}
          >
            {others.map((column) => (
              <option key={column.id} value={column.id}>
                {column.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <table className={styles.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={styles.labels}>
              <span className="sr-only">Compared</span>
            </th>
            {columns.map((column) => (
              <th
                key={column.id}
                scope="col"
                className={cn(
                  styles.column,
                  look(column.id),
                  column.id === ours?.id && styles.oursTop,
                )}
              >
                <span className={styles.name}>{column.name}</span>
                {column.note && <span className={styles.note}>{column.note}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {shown.map((row, index) => (
            <tr key={row.id}>
              <th scope="row" className={styles.label}>
                {row.label}
              </th>
              {columns.map((column) => (
                <td
                  key={column.id}
                  className={cn(
                    styles.cell,
                    look(column.id),
                    column.id === ours?.id && index === shown.length - 1 && styles.oursBottom,
                  )}
                >
                  <ComparisonValue
                    value={row.values[column.id] ?? false}
                    ours={column.id === ours?.id}
                    drawn={seen || still}
                    delay={still ? 0 : index * 0.07}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
