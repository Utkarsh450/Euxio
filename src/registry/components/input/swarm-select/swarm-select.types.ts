import type { ComponentPropsWithRef } from 'react';

export interface SwarmOption {
  value: string;
  label: string;
  /** A few quiet words on the right. */
  hint?: string;
  /** Of its little planet, and of the swarm when it is chosen. Any color CSS knows. */
  color?: string;
}

export interface SwarmSelectProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'defaultValue' | 'onChange' | 'children'
> {
  /** What is chosen here, for example "Mood". */
  label: string;
  /** Looks best with three to eight. */
  options: readonly SwarmOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** With a name, its value is sent with a form. */
  name?: string;
  disabled?: boolean;
}
