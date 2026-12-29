import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { SignaturePad } from './signature-pad.component';
import { signaturePadMeta } from './signature-pad.meta';

export function SignaturePadDemo() {
  const [penSize, setPenSize] = useState(4);
  return (
    <DemoStage
      name={signaturePadMeta.name}
      settings={
        <RangeSetting
          label="Pen size"
          note="For the next line you draw"
          min={2}
          max={8}
          unit="px"
          value={penSize}
          onChange={setPenSize}
        />
      }
    >
      <SignaturePad penSize={penSize} />
    </DemoStage>
  );
}
