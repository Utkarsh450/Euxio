import {
  Ban,
  CircleAlert,
  CircleCheck,
  CircleDashed,
  CircleStop,
  Hand,
  LoaderCircle,
  TimerOff,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/registry/core/utils';
import { agentStatusStyles as styles, statusColors, statusTints } from './agent-status.styles';
import type { AgentStatus } from './agent-status.types';
import { statusWords } from './agent-status.words';

/** Every state has a shape of its own, so it can be told apart without its color. */
const icons: Readonly<Record<AgentStatus, LucideIcon>> = {
  queued: CircleDashed,
  running: LoaderCircle,
  waiting: Hand,
  done: CircleCheck,
  failed: CircleAlert,
  stopped: CircleStop,
  approved: CircleCheck,
  rejected: Ban,
  expired: TimerOff,
};

/** Only the shape. Write or say the word next to it. */
export function AgentStatusIcon({
  status,
  className,
}: {
  status: AgentStatus;
  className?: string;
}) {
  const Icon = icons[status];
  return (
    <Icon
      aria-hidden
      data-status={status}
      className={cn(
        styles.icon,
        statusColors[status],
        status === 'running' && styles.running,
        className,
      )}
    />
  );
}

/** These want to be noticed. The others stay calm. */
const loud: ReadonlySet<AgentStatus> = new Set(['running', 'waiting', 'failed']);

/** The shape and the word. */
export function AgentStatusMark({
  status,
  className,
  children = statusWords[status],
}: {
  status: AgentStatus;
  className?: string;
  /** In place of the usual word. */
  children?: ReactNode;
}) {
  return (
    <span
      data-loud={loud.has(status)}
      className={cn(
        loud.has(status)
          ? cn(styles.mark, statusColors[status], statusTints[status])
          : styles.quiet,
        className,
      )}
    >
      <AgentStatusIcon status={status} />
      {children}
    </span>
  );
}
