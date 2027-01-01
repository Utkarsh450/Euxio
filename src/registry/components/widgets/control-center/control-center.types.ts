import type { ReactNode } from 'react';
import type { WidgetBaseProps } from '@/registry/core/widget';

export interface ControlCenterButton {
  id: string;
  label: string;
  icon: ReactNode;
  on: boolean;
}

export interface ControlCenterProps extends WidgetBaseProps {
  /** Names the tall slider, for example "Volume". */
  label: string;
  icon: ReactNode;
  /** From 0 to 100. */
  value: number;
  onValueChange: (value: number) => void;
  /** The two round buttons. */
  buttons: readonly [ControlCenterButton, ControlCenterButton];
  onToggle: (id: string) => void;
}
