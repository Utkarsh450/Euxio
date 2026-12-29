import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface MemoryItem {
  id: string;
  text: string;
  /** Where it comes from, for example "From your chat on 3 May". */
  from?: string;
  /** Stands before where it comes from. */
  icon?: ReactNode;
  /** Learned since people looked the last time. */
  isNew?: boolean;
}

export interface AgentMemoryProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title?: string;
  items: readonly MemoryItem[];
  /** Gets the whole list after a line was changed, forgotten, brought back or added. */
  onItemsChange: (items: readonly MemoryItem[]) => void;
  /** Lets people tell the agent something themselves. */
  canAdd?: boolean;
}
