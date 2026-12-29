import type { ComponentPropsWithRef } from 'react';

export interface AppliedDiscount {
  code: string;
  /** Shown next to the code, for example "10% off". */
  label: string;
}

export interface DiscountFieldProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** The discount in use. Your app owns it, because it also owns the total. */
  discount: AppliedDiscount | null;
  /** Check the code and set `discount`. Throw an error to show its message. */
  onApply: (code: string, options: { signal: AbortSignal }) => void | Promise<void>;
  onRemove: () => void;
  label?: string;
}
