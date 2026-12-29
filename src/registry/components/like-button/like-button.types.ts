import type { ComponentPropsWithRef } from 'react';

export interface LikeButtonProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  liked: boolean;
  /** How many people like it, with this person when `liked` is true. */
  count: number;
  /** Return a promise to save it. Throw an error to show its message and take the change back. */
  onLikedChange: (liked: boolean, options: { signal: AbortSignal }) => void | Promise<void>;
  label?: string;
  disabled?: boolean;
}
