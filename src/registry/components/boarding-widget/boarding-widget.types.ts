import type { WidgetBaseProps } from '@/registry/core/widget';

export interface BoardingWidgetProps extends WidgetBaseProps {
  gate: string;
  seat: string;
  passenger: string;
  /** For example "Gate closes in 14 min". */
  note: string;
  /** Decides the pattern on the back. */
  code: string;
}
