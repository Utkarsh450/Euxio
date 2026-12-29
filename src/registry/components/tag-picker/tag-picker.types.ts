import type { ComponentPropsWithRef } from 'react';

export interface TagOption {
  id: string;
  label: string;
  /** Any CSS color. The text and the background are mixed from it, so it stays readable. */
  color: string;
}

export interface TagPickerProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  options: readonly TagOption[];
  /** The ids of the chosen tags, in order. */
  value: readonly string[];
  onValueChange: (value: readonly string[]) => void;
  /** Lets people make a new tag from what they typed. Add it to the options and to the value. */
  onCreate?: (label: string) => void;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
}
