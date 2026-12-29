import { CoffeeIcon } from '@phosphor-icons/react/dist/csr/Coffee';
import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { OrderWidget } from './order-widget.component';
import { orderWidgetMeta } from './order-widget.meta';

export function OrderWidgetDemo() {
  const [amount, setAmount] = useState(1);
  return (
    <WidgetStage name={orderWidgetMeta.name} size="small" fixed={['accent']} tone="paper">
      {(tone) => (
        <OrderWidget
          tone={tone}
          name="Cappuccino"
          detail="160 ml"
          picture={<CoffeeIcon />}
          price={550}
          amount={amount}
          onAmountChange={setAmount}
        />
      )}
    </WidgetStage>
  );
}
