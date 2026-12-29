import type { BackdropProps } from '@/registry/core/shader';

export interface RibbedGlassProps extends Omit<BackdropProps, 'children'> {
  src: string;
  /** What is on the picture. */
  alt: string;
  /** How many ribs the whole width has. */
  ribs?: number;
  /** How strongly each rib bends the picture. */
  bend?: number;
  /** Where the glass begins without a pointer, from 0 at the left to 1 at the right. */
  edge?: number;
}
