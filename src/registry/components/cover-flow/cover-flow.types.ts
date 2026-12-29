import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface CoverFlowItem {
  id: string;
  label: string;
  /** A second line under the name. */
  detail?: string;
  /** The cover itself, usually an image. */
  cover: ReactNode;
  /** The light behind the cover. Any CSS color or gradient. */
  glow?: string;
}

export interface CoverFlowProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Names the whole group for screen readers. */
  label: string;
  items: readonly CoverFlowItem[];
  /** The cover in front at the start. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** How far the covers at the side turn away, in degrees. */
  turn?: number;
}
