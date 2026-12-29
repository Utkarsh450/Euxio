import type { ComponentPropsWithoutRef } from 'react';

export interface SandTextProps extends Omit<ComponentPropsWithoutRef<'span'>, 'children'> {
  /** One line. When it changes, the same grains form the new words. */
  text: string;
  /** Colors from left to right. Without them the sand has the color of your text. */
  colors?: readonly string[] | undefined;
  /** How far the pointer pushes, in pixels. */
  reach?: number;
  /** The most grains to use. More looks finer and costs more. */
  grains?: number;
}
