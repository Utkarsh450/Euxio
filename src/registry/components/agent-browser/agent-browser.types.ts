import type { ComponentPropsWithoutRef, ReactNode } from 'react';

export interface AgentPointer {
  /** From the left edge of the page, in percent. */
  x: number;
  /** From the top edge of the page, in percent. */
  y: number;
  /** Raise it by one for every click. */
  clicks?: number;
}

export interface AgentBrowserProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  /** The name on the pointer. */
  agent: string;
  /** The address of the page, without `https://`. */
  address: string;
  /** The page itself: a picture, a frame or your own content. */
  children: ReactNode;
  pointer?: AgentPointer;
  /** What it does right now, such as "Chooses a delivery day". */
  action: string;
  /** Who has the page. */
  control: 'agent' | 'person';
  onControlChange: (control: 'agent' | 'person') => void;
  /** The color of the pointer. White has to be readable on it. */
  color?: string;
}
