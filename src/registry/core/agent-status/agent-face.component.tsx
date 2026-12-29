import { cn } from '@/registry/core/utils';
import { agentStatusStyles as styles } from './agent-status.styles';
import type { AgentIdentity } from './agent-status.types';

/** An agent as a small colored circle. Write its name next to it, or say it to screen readers. */
export function AgentFace({ agent, className }: { agent: AgentIdentity; className?: string }) {
  return (
    <span
      aria-hidden
      title={agent.name}
      style={{ backgroundColor: agent.color }}
      className={cn(styles.face, className)}
    >
      {agent.icon ?? agent.name.slice(0, 1).toUpperCase()}
    </span>
  );
}
