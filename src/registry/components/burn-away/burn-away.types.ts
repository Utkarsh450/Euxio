import type { TurningPictureProps } from '@/registry/core/picture-turn';

export interface BurnAwayProps extends TurningPictureProps {
  /** How torn the edge of the fire is. 0 is a clean circle, 1 is paper. */
  ragged?: number;
  /** Seconds until all of it has burned. */
  duration?: number;
}
