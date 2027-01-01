import type { ComponentPropsWithRef } from 'react';

export type ToastTone = 'info' | 'success' | 'error' | 'loading';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  /** For example Undo or Retry. Using it also closes the toast. */
  action?: { label: string; onClick: () => void };
  /** Milliseconds. Errors, loading and toasts with an action stay until closed. */
  duration?: number;
}

export interface ToastStackProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Oldest first, as `useToasts` returns them. */
  toasts: readonly ToastMessage[];
  onDismiss: (id: string) => void;
  /** Pixels of each tucked toast that show. */
  peek?: number;
  /** Pixels between toasts once fanned out. */
  gap?: number;
}
