import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface Person {
  id: string;
  name: string;
  /** A second line, for example a team or an email address. */
  detail?: string;
  /** Fills the circle, for example an image. Leave out to show initials. */
  avatar?: ReactNode;
}

export interface AssigneePickerProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  people: readonly Person[];
  /** The ids of the chosen people. */
  value: readonly string[];
  onValueChange: (value: readonly string[]) => void;
  label?: string;
  /** Shown while nobody is chosen. */
  placeholder?: string;
  /** Circles to show before the rest becomes "+2". */
  maxShown?: number;
  /** Which side of the button the list lines up with. */
  align?: 'start' | 'center';
  disabled?: boolean;
}
