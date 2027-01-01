import type { ComponentPropsWithoutRef, ReactNode } from 'react';

interface DockEntry {
  id: string;
  label: string;
  icon: ReactNode;
}
/** A link or a button. */
export type DockItem = DockEntry & ({ href: string } | { onSelect: () => void });

export interface DockProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
  items: readonly DockItem[];
  label?: string;
  /** Id of the item you are at. Gets a dot. */
  current?: string;
}
