import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface ExpandableItem {
  id: string;
  title: string;
  subtitle?: string;
  /** Fills the picture box, so use `size-full object-cover`. */
  picture?: ReactNode;
  /** Shown when the row is open. */
  details: ReactNode;
}

export interface ExpandableListProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  items: readonly ExpandableItem[];
  /** The open row. Leave out to let the list keep track itself. */
  openId?: string | null;
  defaultOpenId?: string | null;
  onOpenChange?: (id: string | null) => void;
}
