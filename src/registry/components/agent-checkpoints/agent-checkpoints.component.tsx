import { useId, useRef, useState } from 'react';
import { useAsyncAction } from '@/registry/core/async-status';
import { cn } from '@/registry/core/utils';
import { meaning } from './agent-checkpoints.logic';
import { CheckpointRow } from './agent-checkpoints.row';
import { agentCheckpointsStyles as styles } from './agent-checkpoints.styles';
import type { AgentCheckpointsProps } from './agent-checkpoints.types';

/** Where the work has been. Later steps stay in the list, so going back is never the end of them. */
export function AgentCheckpoints({
  title = 'Checkpoints',
  checkpoints,
  currentId,
  onRestore,
  className,
  ...props
}: AgentCheckpointsProps) {
  const dot = useId();
  const root = useRef<HTMLElement>(null);
  const [asked, setAsked] = useState<string | null>(null);
  const { status, error, run, reset } = useAsyncAction();
  const now = checkpoints.findIndex(({ id }) => id === currentId);

  function ask(id: string | null) {
    reset();
    setAsked(id);
  }

  async function go(id: string) {
    const { ok } = await run((signal) => onRestore(id, { signal }));
    if (!ok) return;
    setAsked(null);
    // The button that had the focus is gone.
    root.current?.focus();
  }

  return (
    <section
      {...props}
      ref={root}
      tabIndex={-1}
      aria-label={title}
      className={cn(styles.root, 'outline-none', className)}
    >
      <div className={styles.head}>
        <p className={styles.title}>{title}</p>
        <p className={styles.count}>
          {now + 1} of {checkpoints.length}
        </p>
      </div>
      <ol className={styles.list}>
        {checkpoints.map((checkpoint, index) => (
          <CheckpointRow
            key={checkpoint.id}
            checkpoint={checkpoint}
            place={index === now ? 'now' : index < now ? 'before' : 'later'}
            last={index === checkpoints.length - 1}
            dot={dot}
            asks={asked === checkpoint.id}
            text={meaning(checkpoints, currentId, checkpoint.id)}
            pending={status === 'pending'}
            error={error}
            onAsk={() => ask(checkpoint.id)}
            onCancel={() => ask(null)}
            onGo={() => void go(checkpoint.id)}
          />
        ))}
      </ol>
      <output className="sr-only">
        {checkpoints[now] && `The work stands at ${checkpoints[now].label}`}
      </output>
    </section>
  );
}
