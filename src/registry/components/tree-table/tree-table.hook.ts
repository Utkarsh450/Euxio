import { useEffect, useRef, useState } from 'react';
import type { Branch } from './tree-table.rows';
import type { TreeRow, TreeTableProps } from './tree-table.types';

/** Remembers which rows are open, and loads what is inside them the first time. */
export function useTree(defaultOpen: readonly string[], onLoad: TreeTableProps['onLoad']) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const [branches, setBranches] = useState<ReadonlyMap<string, Branch>>(() => new Map());
  const requests = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const running = requests.current;
    return () => running.forEach((request) => request.abort());
  }, []);

  const setBranch = (id: string, branch: Branch) =>
    setBranches((now) => new Map(now).set(id, branch));

  async function load(row: TreeRow) {
    if (!onLoad) return;
    requests.current.get(row.id)?.abort();
    const request = new AbortController();
    requests.current.set(row.id, request);
    setBranch(row.id, { status: 'pending' });
    try {
      const rows = await onLoad(row, { signal: request.signal });
      if (!request.signal.aborted) setBranch(row.id, { status: 'ready', rows });
    } catch (error) {
      if (request.signal.aborted) return;
      const message = error instanceof Error ? error.message : '';
      setBranch(row.id, { status: 'error', message: message || 'Could not load.' });
    }
  }

  function toggle(row: TreeRow) {
    const next = new Set(open);
    const opens = !next.delete(row.id);
    if (opens) next.add(row.id);
    setOpen(next);
    if (row.children !== 'later' || branches.get(row.id)?.status === 'ready') return;
    if (opens) void load(row);
    else requests.current.get(row.id)?.abort();
  }

  return { open, branches, toggle, load };
}
