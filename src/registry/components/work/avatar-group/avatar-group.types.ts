import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface AvatarGroupProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  people: readonly AvatarPerson[];
  /** Says who these people are, for example "Editors". */
  label?: string;
  /** How many faces to show before the rest becomes a number. */
  max?: number;
}

export interface AvatarPerson {
  id: string;
  name: string;
  /** A picture. Without one, the first letters of the name are shown. */
  avatar?: ReactNode;
  /** A second line in the list, for example a role. */
  detail?: string;
}
