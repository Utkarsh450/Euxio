import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface BurnPicture {
  /** One from another site must allow it with a CORS header, or it changes without the fire. */
  src: string;
  /** What it shows, for people who cannot see it. */
  alt: string;
}

export interface BurnAwayProps extends Omit<BackdropProps, 'children'> {
  /** They come one after the other, and then from the start again. */
  pictures: readonly BurnPicture[];
  /** What the button says to a screen reader. */
  label?: string;
  /** The hottest line, the flame, and the glow around it. */
  colors?: ShaderColors;
  /** How torn the edge of the fire is. 0 is a clean circle, 1 is paper. */
  ragged?: number;
  /** Seconds until all of it has burned. */
  duration?: number;
  /** The next picture is there. */
  onTurn?: (index: number) => void;
}
