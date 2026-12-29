import type { ComponentPropsWithoutRef } from 'react';

export interface DecodingTextProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  text: string;
  /** Seconds until every letter is right. */
  duration?: number;
  /** Letters to choose from while a letter is still wrong. */
  letters?: string;
  /** When it plays: the first time it is on screen, or each time the pointer comes over it. */
  playOn?: 'view' | 'hover';
}
