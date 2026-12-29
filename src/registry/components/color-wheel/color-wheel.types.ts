import type { ComponentPropsWithRef } from 'react';

export interface ColorWheelProps extends Omit<
  ComponentPropsWithRef<'section'>,
  'children' | 'onChange'
> {
  label: string;
  /** A hex color, for example "#3B82F6". */
  value: string;
  onValueChange: (value: string) => void;
}
