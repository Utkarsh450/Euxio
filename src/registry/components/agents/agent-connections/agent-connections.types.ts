import type { ComponentPropsWithRef, ReactNode } from 'react';

/** `ask` means that a person has to agree each time. */
export type ToolAccess = 'always' | 'ask' | 'never';

export interface ConnectionTool {
  id: string;
  /** As the server calls it, for example "create_issue". */
  name: string;
  about?: string;
  access: ToolAccess;
}

export interface AgentConnection {
  id: string;
  name: string;
  /** Where it runs, for example "mcp.linear.app" or "npx files". */
  address: string;
  icon: ReactNode;
  /** `off` is chosen by people, `failed` is not. */
  status: 'on' | 'connecting' | 'failed' | 'off';
  /** Why it failed, and what helps. */
  error?: string;
  tools: readonly ConnectionTool[];
}

export interface AgentConnectionsProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onToggle'
> {
  title?: string;
  connections: readonly AgentConnection[];
  /** Switches a server on or off. Set its status to `connecting` until it answers. */
  onToggle: (id: string, on: boolean) => void;
  onRetry?: (id: string) => void;
  onAccessChange: (connection: string, tool: string, access: ToolAccess) => void;
  onAdd?: () => void;
}
