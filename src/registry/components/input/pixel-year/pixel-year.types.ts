import type { ComponentPropsWithRef } from 'react';

export interface YearMonth {
  /** The whole name, for screen readers. */
  name: string;
  /** Written large into the sky. Three letters fit best. */
  short: string;
  /** What it is like there in this month. */
  note: string;
  degrees: number;
}

export interface PixelYearProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** A month, from 0 for January to 11 for December. */
  value?: number;
  defaultValue?: number;
  onValueChange?: (month: number) => void;
  /** Twelve of them. Keep the list stable between renders. */
  months?: readonly YearMonth[];
  label?: string;
}
