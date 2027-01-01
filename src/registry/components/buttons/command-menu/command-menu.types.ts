import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface CommandItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** The color of the tile behind the icon. Any CSS color. */
  color?: string;
  /** Shown at the end, for example ["⌘", "N"]. It is a hint only: you listen for the keys. */
  shortcut?: readonly string[];
  /** Other words people may type. */
  keywords?: string;
}

export interface CommandGroup {
  label: string;
  items: readonly CommandItem[];
}

export interface CommandMenuProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onSelect'
> {
  groups: readonly CommandGroup[];
  onSelect: (item: CommandItem) => void;
  /** Names the field and the list for screen readers. */
  label?: string;
  placeholder?: string;
  emptyText?: string;
}

export interface CommandDialogProps extends CommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
