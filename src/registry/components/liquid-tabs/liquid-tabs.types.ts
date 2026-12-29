import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface LiquidTabsProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  tabs: readonly LiquidTab[];
  /** The id of the chosen tab. */
  value: string;
  onValueChange: (value: string) => void;
  /** Says what the tabs choose, for example "Section". */
  label: string;
}

export interface LiquidTab {
  id: string;
  label: string;
  icon: ReactNode;
  /** Any CSS color for the bead. White must be readable on it. Without one it is your primary color. */
  color?: string;
}
