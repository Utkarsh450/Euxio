import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { AgentCheckpoints } from './agent-checkpoints.component';
import { agentCheckpointsMeta } from './agent-checkpoints.meta';

const checkpoints = [
  { id: 'start', label: 'Copied the old order page', time: '10:12', added: 212 },
  { id: 'days', label: 'Added delivery days', time: '10:18', added: 64, removed: 9 },
  { id: 'phone', label: 'Made it fit on phones', time: '10:26', added: 31, removed: 28 },
  { id: 'pay', label: 'Moved paying to the end', time: '10:39', added: 118, removed: 73 },
  { id: 'words', label: 'Rewrote every button', time: '10:47', added: 22, removed: 22 },
];

export function AgentCheckpointsDemo() {
  const [currentId, setCurrentId] = useState('pay');
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={agentCheckpointsMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="flex max-h-full w-full justify-center overflow-y-auto p-1">
        <AgentCheckpoints
          checkpoints={checkpoints}
          currentId={currentId}
          onRestore={async (id, { signal }) => {
            await fakeRequest(signal, 700);
            if (fails) throw new Error('A file is open in another program.');
            setCurrentId(id);
          }}
        />
      </div>
    </DemoStage>
  );
}
