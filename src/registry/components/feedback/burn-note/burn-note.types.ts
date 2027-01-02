import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface BurnNoteProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What happened, in a few words. */
  children: ReactNode;
  /** Seconds until nothing is left of it. It waits while someone points at it or has the focus in it. */
  duration?: number;
  /** The fire goes out, and the note is whole again. */
  onUndo?: () => void;
  /** It has burnt: now it is final. */
  onGone?: () => void;
  undoLabel?: string;
  /** Shown after undo. */
  savedLabel?: string;
}
