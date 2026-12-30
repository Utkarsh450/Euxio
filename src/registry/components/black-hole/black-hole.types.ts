import type { TurningPictureProps } from '@/registry/core/picture-turn';

export interface BlackHoleProps extends TurningPictureProps {
  /** How large it is, and how far it bends the picture. 1 is normal. */
  mass?: number;
}
