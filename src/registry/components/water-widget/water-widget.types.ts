import type { WidgetBaseProps } from '@/registry/core/widget';

export interface WaterWidgetProps extends WidgetBaseProps {
  /** In milliliters. */
  amount: number;
  goal: number;
  /** One press adds this much. */
  glass?: number;
  onAmountChange: (amount: number) => void;
}
