import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { PausePlan } from './pause-plan.component';
import { pausePlanMeta } from './pause-plan.meta';

export function PausePlanDemo() {
  const [paused, setPaused] = useState(0);
  const [price, setPrice] = useState(12);
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      soft
      name={pausePlanMeta.name}
      settings={
        <>
          <RangeSetting
            label="Price"
            min={5}
            max={60}
            unit=" a month"
            value={price}
            onChange={setPrice}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <PausePlan
        plan="Pro plan"
        note="Visa ending in 4242"
        price={price}
        nextCharge="2027-01-14"
        paused={paused}
        onPausedChange={setPaused}
        onSave={async (_months, { signal }) => {
          await fakeRequest(signal, 900);
          if (fails) throw new Error('Nothing was changed. Try again.');
        }}
      />
    </DemoStage>
  );
}
