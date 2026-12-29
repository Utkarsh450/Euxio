import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Only shown. Listen for the keys yourself. */
  shortcut?: string;
  /** Red, for things that take something away. */
  danger?: boolean;
  disabled?: boolean;
  /** Draws a line above the item. */
  separated?: boolean;
  /** Leave out for an item that opens `items`. */
  onSelect?: () => void;
  /** Opens to the side. */
  items?: readonly ContextMenuItem[];
}

export interface ContextMenuProps extends ComponentPropsWithRef<'div'> {
  /** Names the menu for screen readers. */
  label: string;
  items: readonly ContextMenuItem[];
  /** The area that opens the menu. Put something in it that can take the focus. */
  children: ReactNode;
  onOpenChange?: (open: boolean) => void;
}
