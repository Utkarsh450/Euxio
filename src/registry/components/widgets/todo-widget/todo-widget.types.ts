import type { WidgetAccent, WidgetBaseProps } from '@/registry/core/widget';

export interface TodoWidgetItem {
  id: string;
  label: string;
  done: boolean;
}

export interface TodoWidgetProps extends WidgetBaseProps {
  title: string;
  /** Three fit. */
  items: readonly TodoWidgetItem[];
  onItemChange: (id: string, done: boolean) => void;
  accent?: WidgetAccent;
}
