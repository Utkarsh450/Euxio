import { useState } from 'react';
import { ChatBubble, ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { asks, sets, type SetName } from './agent-tool-call.demo.data';
import { useToolRun } from './agent-tool-call.demo.hook';
import { AgentToolCalls } from './agent-tool-call.group';
import { agentToolCallMeta } from './agent-tool-call.meta';
import type { ToolCall, ToolCallStatus } from './agent-tool-call.types';

const names = [
  { value: 'usual', label: 'Usual' },
  { value: 'long', label: 'Long text' },
  { value: 'many', label: '60 calls' },
] as const;

export function AgentToolCallDemo() {
  const [name, setName] = useState<SetName>('usual');
  const [fails, setFails] = useState(false);
  const tools = sets[name];
  const { run, running, play, restart, retry } = useToolRun(tools, fails);

  const statusOf = (at: number): ToolCallStatus => {
    if (at < run.at) return 'done';
    if (at > run.at) return 'queued';
    return run.failed ? 'failed' : 'running';
  };

  const calls = tools.map(({ takes: _takes, output, ...tool }, at): ToolCall => {
    const status = statusOf(at);
    const now = at === run.at;
    return {
      ...tool,
      status,
      output: status === 'done' ? output : undefined,
      duration: now ? run.spent : run.times[at],
      attempt: now ? run.attempt : 1,
      onRetry: retry,
    };
  });

  return (
    <DemoStage
      soft
      name={agentToolCallMeta.name}
      playing={running}
      onPlayingChange={play}
      settings={
        <>
          <ChoiceSetting
            label="Calls"
            options={names}
            value={name}
            onChange={(next) => {
              setName(next);
              restart();
            }}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0 @max-2xl:max-h-[calc(100%-6.5rem)]">
        <ChatBubble>{asks[name]}</ChatBubble>
        <AgentToolCalls key={name} calls={calls} />
      </div>
    </DemoStage>
  );
}
