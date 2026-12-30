import type { ComponentPropsWithoutRef } from 'react';

export interface PickableModel {
  id: string;
  name: string;
  /** What it is best for, in a few words. */
  text: string;
  /** From 1 to 5. */
  speed: number;
  /** From 1 to 5. */
  skill: number;
  /** Such as `$3 / 1M`. */
  price: string;
  /** Why it cannot be chosen right now. */
  locked?: string;
}

export interface ModelPickerProps extends Omit<ComponentPropsWithoutRef<'fieldset'>, 'children'> {
  models: readonly PickableModel[];
  value: string;
  onValueChange: (id: string) => void;
  label?: string;
}
