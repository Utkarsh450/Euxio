import type { ReactNode } from 'react';
import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface CalorieGaugeProps extends WidgetBaseProps {
  /** What is measured, for example "kcal burned". */
  label: string;
  icon: ReactNode;
  value: number;
  goal: number;
  accent?: WidgetAccent;
}
