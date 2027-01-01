import { useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { cn } from '@/registry/core/utils';
import type { DiffLine, Patch } from './agent-diff.patch';
import { agentDiffStyles as styles } from './agent-diff.styles';
import type { DiffChange } from './agent-diff.types';

/** More lines than anybody reads at once. The rest comes when asked for. */
const FIRST = 200;

const signs = { added: '+', removed: '−', same: '' } as const;

function Text({ line: { text, mark, kind } }: { line: DiffLine }) {
  if (!mark || mark[0] === mark[1]) return text;
  return (
    <>
      {text.slice(0, mark[0])}
      <mark className={kind === 'added' ? styles.addedMark : styles.removedMark}>
        {text.slice(...mark)}
      </mark>
      {text.slice(mark[1])}
    </>
  );
}

function Line({ line }: { line: DiffLine }) {
  if (line.kind === 'gap') {
    return (
      <div className={styles.gap}>
        <span aria-hidden>…</span> {line.text}
      </div>
    );
  }
  return (
    <div data-line={line.kind} className={cn(styles.line, styles[line.kind])}>
      <span aria-hidden className={styles.number}>
        {line.number}
      </span>
      <span aria-hidden className={styles.sign}>
        {signs[line.kind]}
      </span>
      <span className={styles.text}>
        {line.kind !== 'same' && <span className="sr-only">{line.kind}: </span>}
        <Text line={line} />
      </span>
    </div>
  );
}

/** What is new and what is gone, line by line. */
export function Lines({ patch, change }: { patch: Patch; change: DiffChange }) {
  const [all, setAll] = useState(false);
  const { lines, binary } = patch;
  if (lines.length === 0) {
    const only = change === 'renamed' ? 'Only the name changed.' : 'No lines to show.';
    return <p className={styles.note}>{binary ? 'This file has no text to show.' : only}</p>;
  }
  const shown = all ? lines : lines.slice(0, FIRST);
  return (
    <>
      <div className={styles.lines}>
        {shown.map((line, at) => (
          // oxlint-disable-next-line react/no-array-index-key -- a line has no other identity
          <Line key={at} line={line} />
        ))}
      </div>
      {shown.length < lines.length && (
        <div className={styles.more}>
          <Action look="quiet" onClick={() => setAll(true)}>
            Show all {lines.length.toLocaleString('en')} lines
          </Action>
        </div>
      )}
    </>
  );
}
