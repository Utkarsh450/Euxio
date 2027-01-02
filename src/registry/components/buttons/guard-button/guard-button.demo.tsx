import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { GuardButton } from './guard-button.component';
import { guardButtonMeta } from './guard-button.meta';

export function GuardButtonDemo() {
  const [fails, setFails] = useState(false);
  const [seconds, setSeconds] = useState(1.8);
  return (
    <DemoStage
      enlarge="center"
      name={guardButtonMeta.name}
      settings={
        <>
          <RangeSetting
            label="Hold for"
            min={1}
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
      <GuardButton
        label="Delete"
        holdFor={seconds * 1000}
        resetAfter={1900}
        onConfirm={async ({ signal }) => {
          await fakeRequest(signal, 600);
          if (fails) throw new Error('He had help from the server. Nothing was deleted.');
        }}
      />
    </DemoStage>
  );
}
