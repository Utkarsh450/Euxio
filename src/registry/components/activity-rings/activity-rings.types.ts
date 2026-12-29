import type { ComponentPropsWithRef } from 'react';

export interface ActivityGoal {
  id: string;
  label: string;
  unit: string;
  /** The amount that closes the ring. */
  goal: number;
  /** Any CSS color. The first goal is the outer ring. */
  color: string;
}

export interface ActivityDay {
  id: string;
  /** The full name, for example "Monday". */
  name: string;
  /** What was reached, by goal id. */
  values: Readonly<Record<string, number>>;
}

export interface ActivityRingsProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  label: string;
  goals: readonly ActivityGoal[];
  days: readonly ActivityDay[];
  /** The last day when left out. */
  defaultDayId?: string;
}
