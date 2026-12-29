import type { ComponentPropsWithRef, ReactNode } from 'react';

export type FlowState = 'waiting' | 'running' | 'done' | 'failed' | 'skipped';

export interface FlowStep {
  id: string;
  label: string;
  /** What it does, or what came out. */
  note?: string;
  icon?: ReactNode;
  state: FlowState;
  /** The middle of the card, in percent of the board. On a narrow board both are swapped. */
  x: number;
  y: number;
}

export interface FlowLink {
  from: string;
  to: string;
}

export interface RopeFlowProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  label: string;
  steps: readonly FlowStep[];
  links: readonly FlowLink[];
  /** Leave it out to keep the cards where they are. */
  onStepMove?: (id: string, place: { x: number; y: number }) => void;
  /** How much longer a rope is than the way between its ends. 0 is tight. */
  slack?: number;
  /** Any CSS color, for the light and for what is done. */
  color?: string;
}
