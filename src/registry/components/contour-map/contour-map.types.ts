import type { BackdropProps } from '@/registry/core/shader';

export interface ContourMapProps extends BackdropProps {
  /** The color of the brightest parts. Everything else has the color of your text. */
  accent?: string;
  /** Higher shows more hills. */
  scale?: number;
  /** How many lines lie between the valley and the top. */
  lines?: number;
}
