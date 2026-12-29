import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { SlideToConfirm } from './slide-to-confirm.component';
import { slideToConfirmMeta } from './slide-to-confirm.meta';

export function SlideToConfirmDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={slideToConfirmMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <SlideToConfirm
        label="Slide to pay $80"
        pendingLabel="Paying"
        successLabel="Paid"
        resetAfter={2200}
        onConfirm={async ({ signal }) => {
          await fakeRequest(signal);
          if (fails) throw new Error('Card declined. Slide to try again.');
        }}
      />
    </DemoStage>
  );
}
