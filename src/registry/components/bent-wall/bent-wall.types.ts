import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface WallTile {
  id: string;
  label: string;
  /** Anything: a picture, or a live component. It can be used once its tile is open. */
  content: ReactNode;
}

export interface BentWallProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** What is on the wall, for screen readers. */
  label: string;
  tiles: readonly WallTile[];
  columns?: number;
  /** How far the wall bends around you. 0 is flat, 1 is strong. */
  bend?: number;
  /** Pixels between two tiles. */
  gap?: number;
  onOpenChange?: (id: string | null) => void;
}
