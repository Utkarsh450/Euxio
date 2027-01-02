import type { ComponentPropsWithRef } from 'react';

export interface FuseButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Runs when the whole fuse has burnt. Throw an error to show its message and start again. */
  onConfirm: (options: { signal: AbortSignal }) => void | Promise<void>;
  label?: string;
  holdLabel?: string;
  pendingLabel?: string;
  successLabel?: string;
  /** Milliseconds to hold it. */
  holdFor?: number;
  /** Red for what cannot be undone, blue for everything else. */
  tone?: 'danger' | 'accent';
  /** Milliseconds before it can be used again. Leave out to keep it confirmed. */
  resetAfter?: number;
}
