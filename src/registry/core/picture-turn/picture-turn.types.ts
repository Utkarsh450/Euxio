import type { BackdropProps, ShaderColors } from '@/registry/core/shader';

export interface TurnPicture {
  /** One from another site must allow it with a CORS header, or it changes without the effect. */
  src: string;
  /** What it shows, for people who cannot see it. */
  alt: string;
}

export interface TurningPictureProps extends Omit<BackdropProps, 'children'> {
  /** They come one after the other, and then from the start again. */
  pictures: readonly TurnPicture[];
  /** What the button says to a screen reader. */
  label?: string;
  colors?: ShaderColors;
  /** The next picture is there. */
  onTurn?: (index: number) => void;
}
