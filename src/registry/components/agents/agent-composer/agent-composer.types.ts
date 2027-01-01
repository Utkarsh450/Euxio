import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { AgentStatus } from '@/registry/core/agent-status';

export interface AgentComposerProps extends Omit<
  ComponentPropsWithRef<'form'>,
  'children' | 'onSubmit'
> {
  /** What the field is for, for example "Message to Builder". */
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  /** Empty the value yourself, so the text is still there when sending fails. */
  onSend: (message: ComposerMessage) => void;
  /** "running" turns Send into Stop. "failed" shows the error. */
  status?: Extract<AgentStatus, 'running' | 'failed'> | undefined;
  /** Without it there is no Stop button. */
  onStop?: (() => void) | undefined;
  /** Why sending did not work. */
  error?: string | undefined;
  /** A message can go only when all of them are done. */
  attachments?: readonly ComposerAttachment[] | undefined;
  /** Files that were chosen, dropped or pasted. Without it no files can be added. */
  onAttach?: ((files: File[]) => void) | undefined;
  onRemoveAttachment?: ((id: string) => void) | undefined;
  onRetryAttachment?: ((id: string) => void) | undefined;
  /** Which files are welcome, as in a file input, for example "image/*,.pdf". */
  accept?: string | undefined;
  /** Who and what can be mentioned with "@". */
  mentions?: readonly ComposerMention[] | undefined;
  /** For long lists: search yourself, and pass what you find as `mentions`. */
  onMentionSearch?: ((query: string) => void) | undefined;
  placeholder?: string | undefined;
  /** Longer text can be written, but not sent. */
  maxLength?: number | undefined;
  disabled?: boolean | undefined;
}

export interface ComposerMessage {
  text: string;
  /** The ids of everything mentioned in the text, each one once. */
  mentions: string[];
  /** The ids of all files. */
  attachments: string[];
}

export interface ComposerAttachment {
  id: string;
  name: string;
  /** In bytes. */
  size?: number | undefined;
  status: Extract<AgentStatus, 'running' | 'done' | 'failed'>;
  /** From 0 to 1. */
  progress?: number | undefined;
  /** Why it failed. */
  error?: string | undefined;
}

export interface ComposerMention {
  id: string;
  label: string;
  hint?: string | undefined;
  icon?: ReactNode;
}
