import type { WidgetBaseProps } from '@/registry/core/widget';

export interface CountdownPillProps extends WidgetBaseProps {
  title: string;
  /** When it starts, in milliseconds like `Date.now()`. */
  startsAt: number;
  joinLabel?: string;
  onJoin: () => void;
}
