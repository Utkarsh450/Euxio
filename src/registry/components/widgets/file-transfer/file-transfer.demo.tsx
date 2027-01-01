import { useState } from 'react';
import { WidgetStage } from '@/registry/demo-kit';
import { FileTransfer } from './file-transfer.component';
import { fileTransferMeta } from './file-transfer.meta';

const total = 2_070_000_000;

export function FileTransferDemo() {
  const [{ sent, speed }, setState] = useState({ sent: 1_380_000_000, speed: 49_000_000 });
  return (
    <WidgetStage
      name={fileTransferMeta.name}
      size="wide"
      every={700}
      onTick={() => {
        const next = 42_000_000 + Math.random() * 16_000_000;
        // Rests for a moment when it is done, then starts again.
        if (sent > total * 1.25) setState({ sent: 90_000_000, speed: next });
        else setState({ sent: sent + next * 1.4, speed: next });
      }}
    >
      {(tone) => (
        <FileTransfer tone={tone} name="final_cut_v3.mov" sent={sent} total={total} speed={speed} />
      )}
    </WidgetStage>
  );
}
