import { ArrowUp } from 'lucide-react';
import { cn } from '@/registry/core/utils';
import type { Sort } from './data-table.rows';
import { dataTableStyles as styles } from './data-table.styles';

interface HeadCellProps {
  label: string;
  isEnd: boolean;
  /** Leave out for a column that cannot be sorted. */
  onSort?: (() => void) | undefined;
  direction: Sort['direction'] | undefined;
}

export function HeadCell({ label, isEnd, onSort, direction }: HeadCellProps) {
  return (
    <th
      scope="col"
      aria-sort={onSort && (direction ?? 'none')}
      className={cn(styles.headCell, isEnd && styles.end)}
    >
      {onSort ? (
        <button type="button" onClick={onSort} className={styles.sort}>
          {label}
          <ArrowUp aria-hidden className={styles.arrow} />
        </button>
      ) : (
        label
      )}
    </th>
  );
}
