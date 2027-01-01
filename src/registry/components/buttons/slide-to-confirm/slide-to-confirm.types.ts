import type { ComponentPropsWithRef } from 'react';

export interface SlideToConfirmProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Runs once the slide is finished. Throw an error to show its message and slide back. */
  onConfirm: (options: { signal: AbortSignal }) => void | Promise<void>;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  /** Milliseconds before it can be used again. Leave out to keep it confirmed. */
  resetAfter?: number;
  disabled?: boolean;
}
