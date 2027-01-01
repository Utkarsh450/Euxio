import type { ComponentPropsWithRef } from 'react';

export interface DustAwayProps extends ComponentPropsWithRef<'div'> {
  /** Turns to dust. Set it back at any time, and the dust becomes the thing again. */
  gone: boolean;
  /** Nothing is left, and its place has closed. A good moment to remove it for real. */
  onGone?: () => void;
  /** Where the wind comes from. */
  from?: 'left' | 'right';
  /** Width of one grain in pixels. */
  grain?: number;
  /** How far the wind carries it. */
  wind?: number;
}
