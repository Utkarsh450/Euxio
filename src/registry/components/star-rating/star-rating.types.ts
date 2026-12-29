import type { ComponentPropsWithRef } from 'react';

export interface StarRatingProps extends Omit<
  ComponentPropsWithRef<'fieldset'>,
  'children' | 'onChange'
> {
  label: string;
  /** From 1 to the number of words, or null while nothing is chosen. */
  value: number | null;
  onValueChange: (value: number) => void;
  /** One word for each star, from worst to best. */
  words?: readonly string[];
  /** Shown while nothing is chosen. */
  placeholder?: string;
}
