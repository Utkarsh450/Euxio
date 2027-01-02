import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface DialItem {
  id: string;
  label: string;
  icon: ReactNode;
  /** A shortcut or a short note, below its name. */
  note?: string;
}

export interface DialMenuProps extends Omit<
  ComponentPropsWithoutRef<'fieldset'>,
  'children' | 'onSelect'
> {
  /** Four to twelve. */
  items: readonly DialItem[];
  /** The middle was pressed: run the one at the top. */
  onSelect: (id: string) => void;
  onActiveChange?: (id: string) => void;
  label?: string;
  /** In pixels. */
  size?: number;
  /** What the middle says after it was pressed. */
  doneLabel?: string;
}
