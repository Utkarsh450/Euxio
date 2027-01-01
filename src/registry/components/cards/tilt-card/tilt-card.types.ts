import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface TiltCardProps extends ComponentPropsWithoutRef<'div'> {
  /** The most it leans, in degrees. */
  max?: number;
  /** A soft light that follows the pointer. */
  glare?: boolean;
  children: ReactNode;
}

export interface TiltLayerProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart' | 'style'
> {
  /** Pixels above the card while it leans. */
  depth: number;
}
