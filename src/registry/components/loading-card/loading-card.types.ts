import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface LoadingCardProps extends Omit<ComponentPropsWithRef<'article'>, 'children'> {
  loading: boolean;
  /** Whether there is a picture at the top. */
  media?: boolean;
  /** Lines of text to expect under the title. */
  lines?: number;
  /** May be empty while loading. */
  children?: ReactNode;
}
