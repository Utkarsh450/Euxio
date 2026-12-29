import type { ComponentPropsWithRef } from 'react';

export interface PaperPlaneProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Gets the text. Return a promise and the folded plane waits for it. Throw an error to unfold it again. */
  onSend: (options: { message: string; signal: AbortSignal }) => void | Promise<void>;
  /** The heading of the letter. */
  label?: string;
  placeholder?: string;
  sendLabel?: string;
  /** Shown where the letter was. */
  sentTitle?: string;
  sentText?: string;
}
