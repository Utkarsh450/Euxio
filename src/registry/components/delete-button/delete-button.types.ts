import type { ComponentPropsWithRef } from 'react';

export interface DeleteButtonProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onDelete'
> {
  /** What gets deleted, for screen readers and messages. */
  itemName: string;
  /** Runs at once. Return a promise to keep it chewing. Throw an error to get the label back. */
  onDelete: (options: { signal: AbortSignal }) => void | Promise<void>;
  /** Put the item back here. */
  onUndo: () => void;
  /** Runs when the time to undo is over. A good moment to remove the row. */
  onGone?: () => void;
  label?: string;
  /** Seconds to change your mind. */
  undoTime?: number;
  disabled?: boolean;
}
