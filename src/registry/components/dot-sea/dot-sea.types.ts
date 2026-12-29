import type { BackdropProps } from '@/registry/core/shader';

export interface DotSeaProps extends BackdropProps {
  /** The color of the brightest parts. Everything else has the color of your text. */
  accent?: string;
  /** Pixels from one dot to the next. */
  gap?: number;
}
