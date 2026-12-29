import type { ComponentPropsWithRef } from 'react';

export interface InlineEditProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  label: string;
  value: string;
  /** Save the text and update `value`. Throw an error to show its message and keep editing. */
  onSave: (value: string, options: { signal: AbortSignal }) => void | Promise<void>;
  /** Return a message when the text cannot be saved. */
  validate?: (value: string) => string | undefined;
  placeholder?: string;
  disabled?: boolean;
}
