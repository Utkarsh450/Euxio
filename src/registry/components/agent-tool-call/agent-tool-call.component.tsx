import { ToolCallCard } from './agent-tool-call.card';
import type { AgentToolCallProps } from './agent-tool-call.types';

/** One tool an agent used. */
export function AgentToolCall({ attempt = 1, defaultOpen = false, ...props }: AgentToolCallProps) {
  return <ToolCallCard {...props} attempt={attempt} defaultOpen={defaultOpen} />;
}
