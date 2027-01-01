import type { ComponentPropsWithRef } from 'react';

export interface InkPoint {
  x: number;
  y: number;
  /** Milliseconds. */
  time: number;
}

export type Stroke = readonly InkPoint[];

export type Signature =
  | { type: 'drawn'; strokes: readonly Stroke[] }
  /** For people who cannot or do not want to draw. */
  | { type: 'typed'; name: string };

export interface SignaturePadProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'onChange'
> {
  /** Runs after every stroke, undo or clear. It gets null when the pad is empty. */
  onChange?: (signature: Signature | null) => void;
  label?: string;
  /** Width of a slow line. Fast lines get thinner. */
  penSize?: number;
  disabled?: boolean;
}
