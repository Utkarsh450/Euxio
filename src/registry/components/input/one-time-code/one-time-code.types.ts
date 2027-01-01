import type { ComponentPropsWithRef } from 'react';

export interface OneTimeCodeProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Runs when the last digit is in. Throw an error to show its message and start over. */
  onComplete: (code: string, options: { signal: AbortSignal }) => void | Promise<void>;
  label?: string;
  successLabel?: string;
  length?: number;
  disabled?: boolean;
}
