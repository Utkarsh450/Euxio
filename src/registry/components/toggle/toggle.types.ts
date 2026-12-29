import type { ComponentPropsWithRef } from 'react';

export interface ToggleProps extends Omit<ComponentPropsWithRef<'div'>, 'children' | 'onChange'> {
  label: string;
  checked: boolean;
  /** Return a promise to show it working. Throw an error to show its message and flip back. */
  onCheckedChange: (checked: boolean, options: { signal: AbortSignal }) => void | Promise<void>;
  /** A short line under the label. */
  description?: string;
  disabled?: boolean;
}
