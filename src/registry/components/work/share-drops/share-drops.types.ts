import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ShareOption {
  id: string;
  label: string;
  icon: ReactNode;
  /** Said when it worked, for example "Link copied". */
  done?: string;
}

export interface ShareDropsProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** What is shared. Screen readers hear it. */
  name: string;
  /** An image. */
  picture: ReactNode;
  /** Up to five. */
  options: readonly ShareOption[];
  /** Return a promise to show it working. Throw an error to show its message. */
  onShare: (id: string, options: { signal: AbortSignal }) => void | Promise<void>;
  /** The color of the drops. Best taken from the bottom of the picture, and dark enough for white icons. */
  color?: string;
  hint?: string;
}
