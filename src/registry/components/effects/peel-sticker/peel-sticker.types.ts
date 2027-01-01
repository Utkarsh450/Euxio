import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface PeelStickerProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** The front of the sticker. It fills all of it. */
  children: ReactNode;
  /** What lies below. Nobody can reach it before the sticker is off. */
  under: ReactNode;
  /** What the sticker is called for screen readers. A press takes it off too. */
  label: string;
  /** The paper on its back. */
  back?: string;
  /** The sticker is off. */
  onPeel?: () => void;
}
