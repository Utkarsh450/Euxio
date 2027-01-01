import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface UsagePart {
  id: string;
  label: string;
  value: number;
  /** Any CSS color. Leave out to use your theme's chart colors. */
  color?: string;
}

export interface UsageMeterProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  label: string;
  parts: readonly UsagePart[];
  /** The limit. */
  total: number;
  /** Turns a number into text, for example "12 GB". */
  format?: (value: number) => string;
  /** A button in the corner, for example "Upgrade" or "Clean up". */
  action?: ReactNode;
}
