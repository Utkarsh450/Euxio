import type { ReactNode } from 'react';
import type { WidgetBaseProps } from '@/registry/core/widget';

export interface OrderWidgetProps extends WidgetBaseProps {
  name: string;
  detail: string;
  picture: ReactNode;
  /** The price of one, in cents. */
  price: number;
  amount: number;
  onAmountChange: (amount: number) => void;
  max?: number;
}
