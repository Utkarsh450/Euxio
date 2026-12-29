import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface ImageCompareProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Shown on the left. Usually an image with its own alt text. */
  before: ReactNode;
  /** Shown on the right, at the same size. */
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  showLabels?: boolean;
  /** Where the divider starts, from 0 to 100. */
  defaultPosition?: number;
}
