import type { ComponentPropsWithRef } from 'react';

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ChecklistProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onToggle'
> {
  label: string;
  items: readonly ChecklistItem[];
  onToggle: (id: string) => void;
  /** Leave out when people should not add items. */
  onAdd?: (text: string) => void;
  /** Leave out when people should not remove items. */
  onRemove?: (id: string) => void;
  addLabel?: string;
}
