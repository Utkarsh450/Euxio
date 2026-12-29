import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ElasticSliderProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  label: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Icons beside the bar. The bar pushes them when it is pulled too far. */
  start?: ReactNode;
  end?: ReactNode;
  /** How the value is written and read aloud, for example "40%". */
  formatValue?: (value: number) => string;
  disabled?: boolean;
}
