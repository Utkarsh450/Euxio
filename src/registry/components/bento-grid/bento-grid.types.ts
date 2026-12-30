import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface BentoTile {
  id: string;
  title: string;
  /** Shows while the tile is large. */
  text?: string;
  /** Fills the tile, behind the words. It is decoration, so screen readers skip it. */
  art?: ReactNode;
  /** For the colors of the tile. */
  className?: string;
}

export interface BentoGridProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  /** Six fill the grid exactly. With other numbers the last one gets wider. */
  tiles: readonly BentoTile[];
  /** The large tile, when you keep track of it yourself. */
  openId?: string;
  defaultOpenId?: string;
  onOpenChange?: (id: string) => void;
}
