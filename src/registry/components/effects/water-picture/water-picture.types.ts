import type { BackdropProps } from '@/registry/core/shader';

export interface WaterPictureProps extends Omit<BackdropProps, 'children'> {
  /** The picture. One from another site must allow that with a CORS header, or it stays dry. */
  src: string;
  /** What it shows, for people who cannot see it. Empty when it is only decoration. */
  alt: string;
  /** How much the rings bend the picture. 1 is normal. */
  strength?: number;
}
