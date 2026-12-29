import { useState } from 'react';
import type { AgentDiffProps, DiffFile, DiffStatus } from './agent-diff.types';

type OpenProps = Pick<AgentDiffProps, 'files' | 'openIds' | 'defaultOpenIds' | 'onOpenIdsChange'>;

interface Choice {
  open: boolean;
  /** The choice was made for a file with this answer. A new answer starts afresh. */
  status: DiffStatus;
}

/** Which files are open. An answered file folds, and the next one without an answer opens. */
export function useOpenFiles({ files, openIds, defaultOpenIds, onOpenIdsChange }: OpenProps) {
  const [chosen, setChosen] = useState<Readonly<Record<string, Choice>>>(() =>
    Object.fromEntries(
      files
        .filter(({ id }) => defaultOpenIds?.includes(id))
        .map(({ id, status }) => [id, { open: true, status }]),
    ),
  );
  const next = defaultOpenIds ? undefined : files.find(({ status }) => status === 'waiting')?.id;

  const isOpen = ({ id, status }: DiffFile) => {
    if (openIds) return openIds.includes(id);
    const choice = chosen[id];
    return choice?.status === status ? choice.open : id === next;
  };

  function toggle(file: DiffFile) {
    const open = !isOpen(file);
    setChosen({ ...chosen, [file.id]: { open, status: file.status } });
    onOpenIdsChange?.(
      files.filter((one) => (one.id === file.id ? open : isOpen(one))).map(({ id }) => id),
    );
  }

  return { isOpen, toggle };
}
