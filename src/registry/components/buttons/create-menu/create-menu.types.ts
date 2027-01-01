import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface CreateMenuItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onSelect: () => void;
}

/** Which side of the button the menu lines up with. */
export type CreateMenuAlign = 'start' | 'center' | 'end';

export interface CreateMenuProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  items: readonly CreateMenuItem[];
  label?: string;
  align?: CreateMenuAlign;
  disabled?: boolean;
}
