import type { ReactNode } from 'react';
import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface SwitchWidgetProps extends WidgetBaseProps {
  icon: ReactNode;
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
  /** Stands below the label while it is on, for example the network. */
  detail?: string;
  accent?: WidgetAccent;
}
