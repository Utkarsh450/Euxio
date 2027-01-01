import { useState } from 'react';
import { DemoStage, demoPictures, RangeSetting } from '@/registry/demo-kit';
import { CardFan } from './card-fan.component';
import { cardFanMeta } from './card-fan.meta';

export function CardFanDemo() {
  const [spread, setSpread] = useState(15);
  const [reach, setReach] = useState(1.5);
  return (
    <DemoStage
      fill
      name={cardFanMeta.name}
      settings={
        <>
          <RangeSetting
            label="Spread"
            min={6}
            max={28}
            step={1}
            unit="°"
            value={spread}
            onChange={setSpread}
          />
          <RangeSetting
            label="Reach"
            min={0.6}
            max={3}
            step={0.1}
            unit=""
            value={reach}
            onChange={setReach}
          />
        </>
      }
    >
      <CardFan
        label="Pictures"
        cards={demoPictures}
        defaultIndex={4}
        spread={spread}
        reach={reach}
        className="size-full"
      />
    </DemoStage>
  );
}
