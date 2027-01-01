import type { ComponentPropsWithRef } from 'react';

export type LoaderVariant = 'cat' | 'dots' | 'ring' | 'bars';

export interface LoaderProps extends Omit<ComponentPropsWithRef<'output'>, 'children'> {
  variant?: LoaderVariant;
  /** Read aloud by screen readers, for example "Loading invoices". */
  label?: string;
  /** Height in pixels. The color is the text color around it. */
  size?: number;
}
