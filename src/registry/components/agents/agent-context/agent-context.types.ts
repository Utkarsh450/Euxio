import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ContextPart {
  id: string;
  label: string;
  note?: string;
  icon?: ReactNode;
  tokens: number;
  /** It has to stay, for example the rules of the agent. */
  fixed?: boolean;
}

export interface AgentContextProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** For example the name of the model. */
  title: string;
  parts: readonly ContextPart[];
  /** How many tokens fit. */
  limit: number;
  /** Leave it out when nothing can be taken away. */
  onRemove?: (id: string) => void;
  /** Makes the long parts shorter. Throw an error to show its message. */
  onMakeRoom?: (options: { signal: AbortSignal }) => void | Promise<void>;
  /** The share of the limit from which it warns. */
  warnAt?: number;
}
