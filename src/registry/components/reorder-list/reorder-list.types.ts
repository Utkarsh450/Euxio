import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ReorderListProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  items: readonly ReorderItem[];
  /** Runs once per move: when a row is dropped, or moved with a key. */
  onOrderChange: (items: readonly ReorderItem[]) => void;
  /** Says what the list is, for example "Up next". */
  label: string;
}

export interface ReorderItem {
  id: string;
  label: string;
  detail?: string;
  /** A picture or icon before the text. */
  media?: ReactNode;
}
