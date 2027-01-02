import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { FuseButton } from './fuse-button.component';
import { fuseButtonMeta } from './fuse-button.meta';

export function FuseButtonDemo() {
  const [fails, setFails] = useState(false);
  const [seconds, setSeconds] = useState(1.8);
  return (
    <DemoStage
      enlarge="center"
      name={fuseButtonMeta.name}
      settings={
        <>
          <RangeSetting
            label="Hold for"
            min={0.8}
            max={4}
            step={0.2}
            unit=" s"
            value={seconds}
            onChange={setSeconds}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <FuseButton
        label="Hold to delete project"
        pendingLabel="Deleting"
        successLabel="Project deleted"
        holdFor={seconds * 1000}
        resetAfter={2200}
        onConfirm={async ({ signal }) => {
          await fakeRequest(signal, 700);
          if (fails) throw new Error('The server said no. Nothing was deleted.');
        }}
      />
    </DemoStage>
  );
}
