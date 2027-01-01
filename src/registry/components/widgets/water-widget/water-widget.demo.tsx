import { useState } from 'react';
import { RangeSetting, WidgetStage } from '@/registry/demo-kit';
import { WaterWidget } from './water-widget.component';
import { waterWidgetMeta } from './water-widget.meta';

export function WaterWidgetDemo() {
  const [amount, setAmount] = useState(1200);
  const [glass, setGlass] = useState(300);
  return (
    <WidgetStage
      name={waterWidgetMeta.name}
      size="small"
      fixed={['corners']}
      settings={
        <RangeSetting
          label="One glass"
          note="Press the water to add it"
          min={100}
          max={500}
          step={100}
          unit=" ml"
          value={glass}
          onChange={setGlass}
        />
      }
    >
      {(tone) => (
        <WaterWidget
          tone={tone}
          amount={amount}
          goal={2400}
          glass={glass}
          onAmountChange={setAmount}
        />
      )}
    </WidgetStage>
  );
}
