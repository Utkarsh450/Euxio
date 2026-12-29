import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { PaperPlane } from './paper-plane.component';
import { paperPlaneMeta } from './paper-plane.meta';

export function PaperPlaneDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={paperPlaneMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <PaperPlane
        sentText="This demo sends it nowhere."
        onSend={async ({ signal }) => {
          await fakeRequest(signal, 900);
          if (fails) throw new Error('It came back. Try again.');
        }}
      />
    </DemoStage>
  );
}
