import type { WidgetBaseProps } from '@/registry/core/widget';

export interface LiveStreamProps extends WidgetBaseProps {
  title: string;
  /** How many people watched at each moment. The last one is now. */
  history: readonly number[];
  peak: number;
}
