import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { VanishingInput } from './vanishing-input.component';
import { vanishingInputMeta } from './vanishing-input.meta';

const examples = ['Ask about your order', 'Where is my parcel?', 'Change my address'];

export function VanishingInputDemo() {
  const [fails, setFails] = useState(false);
  const [every, setEvery] = useState(3);
  return (
    <DemoStage
      name={vanishingInputMeta.name}
      settings={
        <>
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
          <RangeSetting
            label="Seconds each"
            min={1}
            max={6}
            unit="s"
            value={every}
            onChange={setEvery}
          />
        </>
      }
    >
      <VanishingInput
        label="Your question"
        placeholders={examples}
        every={every}
        className="max-w-72 pt-7 @2xl:max-w-lg"
        onSend={async (_text, signal) => {
          await fakeRequest(signal, 1100);
          if (fails) throw new Error('Not sent. Check your connection and try again.');
        }}
      />
    </DemoStage>
  );
}
