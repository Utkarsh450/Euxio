import { useState } from 'react';
import { Action } from '@/registry/core/agent-action';
import { agentCard } from '@/registry/core/agent-status';
import { ChatBubble, ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentFleet } from './agent-fleet.component';
import type { FleetName } from './agent-fleet.demo.data';
import { useFleet } from './agent-fleet.demo.hook';
import { agentFleetMeta } from './agent-fleet.meta';

const names = [
  { value: 'usual', label: 'Usual' },
  { value: 'long', label: 'Long' },
  { value: 'many', label: '60' },
  { value: 'none', label: 'None' },
] as const;

export function AgentFleetDemo() {
  const [name, setName] = useState<FleetName>('usual');
  const [fails, setFails] = useState(false);
  const [selected, setSelected] = useState<string>();
  const { agents, running, restart, play, stop, retry, allow } = useFleet(name, fails);
  const asks = agents.find(({ id, status }) => id === selected && status === 'waiting');

  return (
    <DemoStage
      soft
      name={agentFleetMeta.name}
      playing={running}
      onPlayingChange={play}
      settings={
        <>
          <ChoiceSetting
            label="Agents"
            options={names}
            value={name}
            onChange={(next) => {
              setName(next);
              setSelected(undefined);
              restart(next);
            }}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0 @max-2xl:max-h-[calc(100%-6.5rem)]">
        {asks ? (
          <section
            aria-label={`Answer ${asks.name}`}
            className={`${agentCard} flex flex-wrap items-center justify-end gap-1.5 p-2 text-[0.8125rem] leading-5`}
          >
            <p className="min-w-40 grow basis-0 pl-1.5 text-pretty wrap-anywhere">{asks.need}</p>
            <Action look="outline" onClick={() => stop(asks.id)}>
              No
            </Action>
            <Action look="approve" onClick={() => allow(asks.id)}>
              Yes
            </Action>
          </section>
        ) : (
          <ChatBubble>Get the launch ready for Friday.</ChatBubble>
        )}
        <AgentFleet
          key={name}
          label="Launch team"
          agents={agents}
          selected={selected}
          onSelect={setSelected}
          onStop={stop}
          onRetry={retry}
        />
      </div>
    </DemoStage>
  );
}
