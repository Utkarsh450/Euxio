import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { AgentStatusMark } from '@/registry/core/agent-status';
import { useKeepFocus } from '@/registry/core/keep-focus';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { Counts } from './agent-diff.counts';
import { File } from './agent-diff.file';
import { useOpenFiles } from './agent-diff.hook';
import { announce, filesText, reviewOf } from './agent-diff.logic';
import { parsePatch } from './agent-diff.patch';
import { agentDiffStyles as styles } from './agent-diff.styles';
import type { AgentDiffProps, DiffStatus } from './agent-diff.types';

/** On a phone there is no room for "the". */
function Label({ verb, scope }: { verb: string; scope: 'one' | 'all' | 'rest' }) {
  if (scope === 'one') return verb;
  if (scope === 'all') return `${verb} all`;
  return (
    <span>
      {verb} <span className="max-sm:sr-only">the</span> rest
    </span>
  );
}

/** What an agent changed. People read it file by file, and keep it or not. */
export function AgentDiff({
  files,
  onDecide,
  openIds,
  defaultOpenIds,
  onOpenIdsChange,
  className,
  ref,
  ...props
}: AgentDiffProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle<HTMLElement | null, HTMLElement | null>(ref, () => root.current);
  useKeepFocus(root);
  const { isOpen, toggle } = useOpenFiles({ files, openIds, defaultOpenIds, onOpenIdsChange });
  /** Which button for all files waits for the answer. */
  const [pressed, setPressed] = useState<DiffStatus>();
  const rows = useMemo(
    () => files.map((file) => ({ file, patch: parsePatch(file.patch) })),
    [files],
  );

  const { waiting, overall, words } = reviewOf(files);
  // Files that already have an answer keep it.
  const open = files.filter(({ status, pending }) => status === 'waiting' && !pending);
  const busy = files.some(({ status, pending }) => status === 'waiting' && pending);
  const alone = files.length === 1;
  const sum = (kind: 'added' | 'removed') => rows.reduce((all, { patch }) => all + patch[kind], 0);

  const scope = alone ? 'one' : waiting === files.length ? 'all' : 'rest';

  const failed = files.find(({ error, pending }) => error && !pending)?.id;
  useEffect(() => {
    const row = [...(root.current?.querySelectorAll<HTMLElement>('[data-file]') ?? [])].find(
      ({ dataset }) => dataset['file'] === failed,
    );
    const list = row?.parentElement;
    // What went wrong must not stay out of sight in a long list.
    if (row && list) list.scrollTo?.({ top: row.offsetTop, behavior: 'instant' });
  }, [failed]);

  const decideAll = (status: DiffStatus) => {
    setPressed(status);
    onDecide(
      open.map(({ id }) => id),
      status,
    );
  };

  return (
    <section
      aria-label="Changed files"
      {...props}
      ref={root}
      tabIndex={-1}
      className={cn(styles.root, className)}
    >
      {files.length === 0 ? (
        <p className={styles.empty}>No files changed.</p>
      ) : (
        <>
          <div className={styles.head}>
            <div className={styles.heading}>
              <p className={styles.title}>{filesText(files.length)} changed</p>
              <Counts added={sum('added')} removed={sum('removed')} />
            </div>
            <TextSwap id={`${overall} ${words}`} className="flex shrink-0">
              <AgentStatusMark status={overall}>{words}</AgentStatusMark>
            </TextSwap>
          </div>
          <ul
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- so the keyboard can scroll it
            tabIndex={0}
            aria-label="Files"
            className={cn(styles.list, waiting === 0 && styles.listEnd)}
          >
            {rows.map(({ file, patch }) => (
              <File
                key={file.id}
                file={file}
                patch={patch}
                open={isOpen(file)}
                alone={alone}
                onToggle={() => toggle(file)}
                onDecide={(status) => {
                  setPressed(undefined);
                  onDecide([file.id], status);
                }}
              />
            ))}
          </ul>
          {waiting > 0 && (
            <div className={styles.actions}>
              {!alone && (
                <span className={styles.progress}>
                  {files.length - waiting} of {files.length}
                  <span className="max-sm:sr-only"> reviewed</span>
                </span>
              )}
              <Action
                look="outline"
                busy={busy && pressed === 'rejected'}
                waits={open.length === 0}
                onClick={() => decideAll('rejected')}
              >
                <Label verb="Reject" scope={scope} />
              </Action>
              <Action
                look="approve"
                busy={busy && pressed === 'approved'}
                waits={open.length === 0}
                onClick={() => decideAll('approved')}
              >
                <Label verb="Approve" scope={scope} />
              </Action>
            </div>
          )}
        </>
      )}
      <output className="sr-only">{announce(files)}</output>
    </section>
  );
}
