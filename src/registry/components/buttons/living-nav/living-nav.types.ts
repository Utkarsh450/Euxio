import type { ComponentPropsWithRef } from 'react';

/** Each one has a life of its own. */
export type LivingIcon = 'home' | 'search' | 'heart' | 'bell' | 'person';

export interface NavPlace {
  value: string;
  label: string;
  icon: LivingIcon;
  /** Of the ink that fills it. Six digits, like `#ff5a6a`. */
  color?: string;
}

export interface LivingNavProps extends Omit<
  ComponentPropsWithRef<'nav'>,
  'children' | 'onChange' | 'defaultValue'
> {
  /** Two to five. Keep the list stable between renders. */
  places: readonly NavPlace[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: string;
}
