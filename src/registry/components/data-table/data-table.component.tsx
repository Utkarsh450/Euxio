import { Search } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { RowCheck } from './data-table.check';
import { HeadCell } from './data-table.head';
import { findRows, nextSort, sortRows, toggleAll, type Sort } from './data-table.rows';
import { dataTableStyles as styles } from './data-table.styles';
import type { DataTableProps, DataTableRow } from './data-table.types';

const below = { y: 72, opacity: 0 };

/** A table to search, sort and select in. */
export function DataTable<Row extends DataTableRow>({
  label,
  columns,
  rows,
  nameOf,
  selected,
  onSelectedChange,
  actions,
  searchLabel = 'Search',
  className,
  ...props
}: DataTableProps<Row>) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort | null>(null);
  const transition = useReducedMotion() ? instant : spring;
  const shown = sortRows(findRows(rows, nameOf, query), columns, sort);
  const ids = shown.map(({ id }) => id);
  const picked = ids.filter((id) => selected.includes(id)).length;
  const hasBar = selected.length > 0;

  return (
    <section {...props} aria-label={label} className={cn(styles.root, className)}>
      <div className={styles.search}>
        <Search aria-hidden className={styles.searchIcon} />
        <input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className={styles.input}
        />
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it */}
      <motion.div layoutScroll tabIndex={0} className={cn(styles.scroll, hasBar && styles.room)}>
        <table aria-label={label} className={styles.table}>
          <thead>
            <tr>
              <th scope="col" className={cn(styles.headCell, 'w-10')}>
                <RowCheck
                  label="Select all rows"
                  checked={picked > 0 && picked === ids.length}
                  partly={picked > 0 && picked < ids.length}
                  onChange={() => onSelectedChange(toggleAll(selected, ids))}
                />
              </th>
              {columns.map(({ id, label: name, sortBy, align }) => (
                <HeadCell
                  key={id}
                  label={name}
                  isEnd={align === 'end'}
                  direction={sort?.column === id ? sort.direction : undefined}
                  onSort={sortBy && (() => setSort(nextSort(sort, id)))}
                />
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => {
              const isSelected = selected.includes(row.id);
              return (
                <motion.tr
                  key={row.id}
                  layout="position"
                  // Only a new order moves the rows. Other changes leave them alone.
                  layoutDependency={ids.join()}
                  transition={transition}
                  data-selected={isSelected ? '' : undefined}
                  className={styles.row}
                >
                  <td className={styles.cell}>
                    <RowCheck
                      label={`Select ${nameOf(row)}`}
                      checked={isSelected}
                      onChange={() =>
                        onSelectedChange(
                          isSelected
                            ? selected.filter((id) => id !== row.id)
                            : [...selected, row.id],
                        )
                      }
                    />
                  </td>
                  {columns.map(({ id, cell, align }) => (
                    <td key={id} className={cn(styles.cell, align === 'end' && styles.end)}>
                      {cell(row)}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className={styles.empty}>Nothing fits “{query}”.</p>}
      </motion.div>
      <AnimatePresence>
        {hasBar && (
          <motion.div
            initial={below}
            animate={{ y: 0, opacity: 1 }}
            exit={below}
            transition={transition}
            className={styles.bar}
          >
            <output className={styles.count}>{selected.length} selected</output>
            {actions}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
