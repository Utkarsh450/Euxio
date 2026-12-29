import type { ReactNode } from 'react';
import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface StatPillProps extends WidgetBaseProps {
  icon: ReactNode;
  /** What is counted. Only for screen readers. */
  label: string;
  value: number;
  accent: WidgetAccent;
  format?: (value: number) => string;
}
