import type { ComponentPropsWithoutRef } from 'react';

export interface VanishingInputProps extends Omit<
  ComponentPropsWithoutRef<'form'>,
  'children' | 'onSubmit'
> {
  /** Throw an error to give the text back and show the message. */
  onSend: (text: string, signal: AbortSignal) => void | Promise<void>;
  /** Examples that take turns while the field is empty. */
  placeholders: readonly string[];
  label?: string;
  /** Seconds each example stays. */
  every?: number;
}
