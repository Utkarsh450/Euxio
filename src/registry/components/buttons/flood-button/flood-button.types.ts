import type { HTMLAttributes, ReactNode } from 'react';

export interface FloodButtonProps extends Omit<HTMLAttributes<HTMLElement>, 'color' | 'children'> {
  children: ReactNode;
  /** The liquid. Any CSS color, also a variable. */
  color?: string;
  /** The words where the liquid covers them. */
  ink?: string;
  /** Where it leads. With it, this is a link and not a button. */
  href?: string;
  /** Where the link opens, such as `_blank`. */
  target?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}
