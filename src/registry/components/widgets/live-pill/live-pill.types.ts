import type { ReactNode } from 'react';
import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface LivePillProps extends WidgetBaseProps {
  icon: ReactNode;
  /** Small, above the title. */
  label: string;
  title: string;
  accent: WidgetAccent;
  /** A short value at the end, for example "3 min". */
  value?: string;
  /** From 0 to 1. Draws a ring at the end instead of the value. */
  progress?: number;
}
