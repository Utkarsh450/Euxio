import type { ComponentPropsWithoutRef } from 'react';

export interface SplitFlapProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** One text for each line. Change them, and the letters flip. */
  lines: readonly string[];
  /** Letters in a line. Longer text is cut off. */
  columns?: number;
  /** Seconds for one flip. */
  pace?: number;
}
