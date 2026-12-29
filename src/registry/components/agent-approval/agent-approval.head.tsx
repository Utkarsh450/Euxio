import { ChevronDown } from 'lucide-react';
import { AgentFace, AgentStatusMark } from '@/registry/core/agent-status';
import { TextSwap } from '@/registry/core/text-swap';
import { cn } from '@/registry/core/utils';
import { agentApprovalStyles as styles } from './agent-approval.styles';
import { TimeLeft } from './agent-approval.time';
import type { AgentApprovalProps } from './agent-approval.types';

interface HeadProps extends Pick<
  AgentApprovalProps,
  'title' | 'status' | 'agent' | 'expiresIn' | 'note'
> {
  open: boolean;
  onToggle: () => void;
}

/** Who asks and how long it waits. Once it is decided, what became of it. */
export function Head({ title, status, agent, expiresIn, note, open, onToggle }: HeadProps) {
  const waiting = status === 'waiting';
  return (
    <div className={styles.head}>
      {waiting ? (
        <p className={styles.who}>
          {agent && <AgentFace agent={agent} />}
          <span className={styles.whoName}>{agent?.name ?? 'Approval'}</span>
        </p>
      ) : (
        <div className={styles.result}>
          <p className={styles.resultTitle}>{title}</p>
          {note && <p className={styles.note}>{note}</p>}
        </div>
      )}
      {waiting && expiresIn !== undefined && <TimeLeft seconds={expiresIn} />}
      <TextSwap id={status} className="flex shrink-0">
        <AgentStatusMark status={status} />
      </TextSwap>
      {!waiting && (
        <button
          type="button"
          aria-expanded={open}
          aria-label="Details"
          onClick={onToggle}
          className={styles.toggle}
        >
          <ChevronDown aria-hidden className={cn(styles.chevron, open && styles.chevronOpen)} />
        </button>
      )}
    </div>
  );
}
