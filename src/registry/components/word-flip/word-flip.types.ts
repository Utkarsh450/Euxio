import type { ComponentPropsWithoutRef } from 'react';

export interface WordFlipProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  words: readonly string[];
  /** Seconds each word stays. */
  every?: number;
  paused?: boolean;
}
