import type { PixelActivity } from '@/registry/core/pixel-mark';
import type { AgentConnection, ConnectionTool, ToolAccess } from './agent-connections.types';

export const accesses: readonly { value: ToolAccess; label: string }[] = [
  { value: 'always', label: 'Always' },
  { value: 'ask', label: 'Ask' },
  { value: 'never', label: 'Never' },
];

/** "3 tools, 1 asks first". What may never run is not counted. */
export function toolsText(tools: readonly ConnectionTool[]): string {
  const usable = tools.filter(({ access }) => access !== 'never').length;
  const asks = tools.filter(({ access }) => access === 'ask').length;
  if (usable === 0) return tools.length === 0 ? 'No tools' : 'All tools blocked';
  const count = usable === 1 ? '1 tool' : `${usable} tools`;
  if (asks === 0) return count;
  return `${count}, ${asks} ${asks === 1 ? 'asks' : 'ask'} first`;
}

export function statusText({ status, tools, error }: AgentConnection): string {
  if (status === 'on') return toolsText(tools);
  if (status === 'connecting') return 'Connecting…';
  return status === 'failed' ? (error ?? 'No answer') : 'Off';
}

export const activityOf: Readonly<Record<AgentConnection['status'], PixelActivity>> = {
  on: 'done',
  connecting: 'searching',
  failed: 'failed',
  off: 'queued',
};
