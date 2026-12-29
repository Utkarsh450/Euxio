import { useState } from 'react';
import { ChatBubble, ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentDiff } from './agent-diff.component';
import { asks, type ChangesName } from './agent-diff.demo.data';
import { useReview } from './agent-diff.demo.hook';
import { agentDiffMeta } from './agent-diff.meta';

const names = [
  { value: 'usual', label: 'Usual' },
  { value: 'long', label: 'Long' },
  { value: 'many', label: '60' },
  { value: 'none', label: 'None' },
] as const;

export function AgentDiffDemo() {
  const [name, setName] = useState<ChangesName>('usual');
  const [fails, setFails] = useState(false);
  const { files, decide, restart } = useReview(name, fails);

  return (
    <DemoStage
      soft
      name={agentDiffMeta.name}
      settings={
        <>
          <ChoiceSetting
            label="Files"
            options={names}
            value={name}
            onChange={(next) => {
              setName(next);
              restart(next);
            }}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex max-h-full w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0 @max-2xl:max-h-[calc(100%-6.5rem)]">
        <ChatBubble>{asks[name]}</ChatBubble>
        <AgentDiff
          key={name}
          files={files}
          onDecide={(ids, status) => void decide(ids, status)}
          className="max-w-none"
        />
      </div>
    </DemoStage>
  );
}
