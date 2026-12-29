import type { ComponentPropsWithRef } from 'react';

export interface SecurityIssue {
  id: string;
  label: string;
  note?: string;
  /** The word on its button, for example "Sign out". */
  action?: string;
}

export interface SecurityCheckProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Whose account it is. */
  account: string;
  issues: readonly SecurityIssue[];
  /** Which of them are solved. */
  solved: readonly string[];
  onSolvedChange: (solved: readonly string[]) => void;
  /** Solves one. Throw an error to show its message and keep the issue. */
  onSolve?: ((id: string, options: { signal: AbortSignal }) => void | Promise<void>) | undefined;
  /** Any CSS color, for the shield. It is green when left out. */
  color?: string;
}
