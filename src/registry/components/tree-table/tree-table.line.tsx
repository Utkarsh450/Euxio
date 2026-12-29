import { ChevronRight } from 'lucide-react';
import { cn } from '@/registry/core/utils';
import type { DataLine, ProblemLine } from './tree-table.rows';
import { treeTableStyles as styles } from './tree-table.styles';

const INDENT = 20;
const indent = (level: number) => ({ paddingInlineStart: (level - 1) * INDENT });

/** The cells of one row. */
export function RowCells({ line, template }: { line: DataLine; template: string }) {
  const { row, level, open, loading } = line;
  return (
    <div role="none" className={styles.line} style={{ gridTemplateColumns: template }}>
      <span role="gridcell" className={styles.first} style={indent(level)}>
        <span aria-hidden className={styles.toggle}>
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            open !== null && (
              <ChevronRight className={cn(styles.chevron, open && styles.chevronOpen)} />
            )
          )}
        </span>
        {row.icon && (
          <span aria-hidden className={styles.icon}>
            {row.icon}
          </span>
        )}
        <span className={styles.name}>{row.name}</span>
      </span>
      {row.cells?.map((cell, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- a cell belongs to its column
        <span key={index} role="gridcell" className={styles.value}>
          {cell}
        </span>
      ))}
    </div>
  );
}

/** Takes the place of rows that could not be loaded. */
export function ProblemCell({ line, onRetry }: { line: ProblemLine; onRetry: () => void }) {
  return (
    <span role="gridcell" className={styles.problem} style={indent(line.level)}>
      <span className={styles.toggle} />
      <span role="alert" className={styles.message}>
        {line.message}
      </span>
      <button type="button" tabIndex={-1} onClick={onRetry} className={styles.retry}>
        Try again
      </button>
    </span>
  );
}
