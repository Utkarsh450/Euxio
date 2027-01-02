import type { ComponentPropsWithRef } from 'react';

export interface GuardButtonProps extends Omit<ComponentPropsWithRef<'button'>, 'children'> {
  /** Runs when the guard has lost. Throw an error to show its message and let him win. */
  onConfirm: (options: { signal: AbortSignal }) => void | Promise<void>;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  /** Milliseconds to hold it. */
  holdFor?: number;
  /** Milliseconds before he is back. Leave out to keep it confirmed. */
  resetAfter?: number;
}
