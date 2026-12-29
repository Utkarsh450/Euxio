import type { ComponentPropsWithRef } from 'react';
import type { ColorFormat } from '@/registry/core/color';

export interface ColorLoupeProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** The picture. From another site it needs CORS headers, or its pixels stay closed. */
  src: string;
  alt: string;
  /** Width divided by height, to show only the middle of a picture. */
  ratio?: number | undefined;
  /** The kept colors as "#RRGGBB", the newest first. */
  colors: readonly string[];
  onColorsChange: (colors: readonly string[]) => void;
  /** How many colors are kept. The oldest makes room. */
  max?: number;
  /** How many pixels fit across the loupe. Fewer pixels look larger. */
  pixels?: number;
  defaultFormat?: ColorFormat;
}
