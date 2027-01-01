import type { TreeRow } from './tree-table.types';

export type Branch =
  | { status: 'pending' }
  | { status: 'error'; message: string }
  | { status: 'ready'; rows: readonly TreeRow[] };

export interface TreeState {
  open: ReadonlySet<string>;
  /** What happened to the rows that load later. */
  branches: ReadonlyMap<string, Branch>;
}

interface Place {
  key: string;
  parent: string | null;
  level: number;
}
export interface DataLine extends Place {
  kind: 'row';
  row: TreeRow;
  position: number;
  size: number;
  /** Null for rows with nothing inside. */
  open: boolean | null;
  loading: boolean;
}
/** Shown inside a row whose content could not be loaded. */
export interface ProblemLine extends Place {
  kind: 'problem';
  row: TreeRow;
  message: string;
}
export type Line = DataLine | ProblemLine;

/** Turns the tree into the list of lines you can see, from top to bottom. */
export function visibleLines(
  rows: readonly TreeRow[],
  state: TreeState,
  parent: string | null = null,
  level = 1,
): readonly Line[] {
  return rows.flatMap((row, index): readonly Line[] => {
    const branch = state.branches.get(row.id);
    const isParent = row.children === 'later' || (row.children?.length ?? 0) > 0;
    const open = isParent && state.open.has(row.id);
    const line: DataLine = {
      kind: 'row',
      key: row.id,
      row,
      parent,
      level,
      position: index + 1,
      size: rows.length,
      open: isParent ? open : null,
      loading: open && branch?.status === 'pending',
    };
    if (!open) return [line];
    if (branch?.status === 'error') {
      const { message } = branch;
      const key = `${row.id}/problem`;
      return [line, { kind: 'problem', key, row, parent: row.id, level: level + 1, message }];
    }
    const inside =
      branch?.status === 'ready' ? branch.rows : row.children === 'later' ? [] : row.children;
    return [line, ...visibleLines(inside ?? [], state, row.id, level + 1)];
  });
}

export type TreeMove = { type: 'focus'; key: string } | { type: 'toggle' } | null;

/** The arrow keys of a file browser: right goes in, left goes out. */
export function moveForKey(lines: readonly Line[], now: number, key: string): TreeMove {
  const line = lines[now];
  if (!line) return null;
  const focus = (target: Line | undefined): TreeMove =>
    target ? { type: 'focus', key: target.key } : null;
  const open = line.kind === 'row' ? line.open : null;
  switch (key) {
    case 'ArrowDown':
      return focus(lines[now + 1]);
    case 'ArrowUp':
      return focus(lines[now - 1]);
    case 'Home':
      return focus(lines[0]);
    case 'End':
      return focus(lines.at(-1));
    case 'ArrowRight':
      if (open === false) return { type: 'toggle' };
      return open && lines[now + 1]?.parent === line.key ? focus(lines[now + 1]) : null;
    case 'ArrowLeft':
      if (open) return { type: 'toggle' };
      return focus(lines.find((other) => other.key === line.parent));
    case 'Enter':
    case ' ':
      return open === null && line.kind === 'row' ? null : { type: 'toggle' };
    default:
      return null;
  }
}
