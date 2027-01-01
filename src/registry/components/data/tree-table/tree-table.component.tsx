import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useTree } from './tree-table.hook';
import { ProblemCell, RowCells } from './tree-table.line';
import { moveForKey, visibleLines, type Line } from './tree-table.rows';
import { treeTableStyles as styles } from './tree-table.styles';
import type { TreeTableProps } from './tree-table.types';

const closed = { height: 0, opacity: 0 };
const nothing: readonly string[] = [];

/** A table whose rows open to show what is inside, as deep as you like. */
export function TreeTable({
  label,
  columns,
  rows,
  defaultOpen = nothing,
  onLoad,
  className,
  ...props
}: TreeTableProps) {
  const { open, branches, toggle, load } = useTree(defaultOpen, onLoad);
  const [active, setActive] = useState<string | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const transition = useReducedMotion() ? instant : spring;
  const lines = visibleLines(rows, { open, branches });
  // The row with the focus may have been folded away.
  const inTabOrder = lines.some(({ key }) => key === active) ? active : lines[0]?.key;
  const template = `minmax(0, 1fr) repeat(${columns.length - 1}, minmax(0, 4.5rem))`;

  function focusLine(key: string) {
    Array.from(body.current?.querySelectorAll<HTMLElement>('[data-line]') ?? [])
      .find((element) => element.dataset['line'] === key)
      ?.focus();
  }
  function act(line: Line) {
    if (line.kind === 'row') {
      if (line.open !== null) toggle(line.row);
      return;
    }
    // The message goes away, so the row it belongs to takes the focus.
    focusLine(line.row.id);
    void load(line.row);
  }
  function onKeyDown(event: KeyboardEvent, line: Line, index: number) {
    const move = moveForKey(lines, index, event.key);
    if (!move) return;
    event.preventDefault();
    if (move.type === 'focus') focusLine(move.key);
    else act(line);
  }

  return (
    <div {...props} role="treegrid" aria-label={label} className={cn(styles.root, className)}>
      <div role="row" className={styles.head} style={{ gridTemplateColumns: template }}>
        {columns.map((column, index) => (
          <span key={column} role="columnheader" className={index > 0 ? styles.number : undefined}>
            {column}
          </span>
        ))}
      </div>
      <div ref={body} role="rowgroup" className={styles.body}>
        <AnimatePresence initial={false}>
          {lines.map((line, index) => (
            <motion.div
              key={line.key}
              role="row"
              data-line={line.key}
              tabIndex={line.key === inTabOrder ? 0 : -1}
              aria-level={line.level}
              {...(line.kind === 'row' && {
                'aria-posinset': line.position,
                'aria-setsize': line.size,
                'aria-busy': line.loading,
                ...(line.open !== null && { 'aria-expanded': line.open }),
              })}
              initial={closed}
              animate={{ height: 'auto', opacity: 1, pointerEvents: 'auto' }}
              exit={{ ...closed, pointerEvents: 'none' }}
              transition={transition}
              onFocus={() => setActive(line.key)}
              onKeyDown={(event) => onKeyDown(event, line, index)}
              onClick={() => {
                if (line.kind === 'row') act(line);
              }}
              className={cn(styles.row, line.kind === 'row' && line.open !== null && styles.parent)}
            >
              {line.kind === 'row' ? (
                <RowCells line={line} template={template} />
              ) : (
                <ProblemCell line={line} onRetry={() => act(line)} />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
