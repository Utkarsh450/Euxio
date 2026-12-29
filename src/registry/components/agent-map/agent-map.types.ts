import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { PixelActivity } from '@/registry/core/pixel-mark';

export interface MapNode {
  id: string;
  label: string;
  /** For example "Research" or "acme/web". */
  role: string;
  icon: ReactNode;
  /** What it does right now, as a picture. Leave it out for tools. */
  activity?: PixelActivity;
  /** The same in a sentence. */
  doing?: string;
}

export interface MapLink {
  from: string;
  to: string;
  /** Calls in a minute. With 0 the line is quiet. */
  rate: number;
}

export interface AgentMapProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  title: string;
  /** From the one who leads to the tools at the end, one group for each column. */
  columns: readonly { title: string; nodes: readonly MapNode[] }[];
  links: readonly MapLink[];
  /** The node that is explained below. */
  selected: string | null;
  onSelectedChange: (id: string | null) => void;
}
