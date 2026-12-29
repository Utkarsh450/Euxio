import { useState } from 'react';
import { ChatBubble, ChoiceSetting, DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentPlan } from './agent-plan.component';
import { plans, type PlanName } from './agent-plan.demo.data';
import { usePlanRun } from './agent-plan.demo.hook';
import { agentPlanMeta } from './agent-plan.meta';

const names = [
  { value: 'usual', label: 'Usual' },
  { value: 'long', label: 'Long' },
  { value: 'many', label: '60' },
  { value: 'empty', label: 'None' },
] as const;

export function AgentPlanDemo() {
  const [name, setName] = useState<PlanName>('usual');
  const [fails, setFails] = useState(false);
  const { run, steps, running, change, answer, restart, play } = usePlanRun(name, fails);

  return (
    <DemoStage
      soft
      name={agentPlanMeta.name}
      playing={running}
      onPlayingChange={play}
      settings={
        <>
          <ChoiceSetting
            label="Steps"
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
      <div className="flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0 @max-2xl:max-h-[calc(100%-6.5rem)]">
        <ChatBubble>{plans[name].ask}</ChatBubble>
        <AgentPlan
          key={name}
          title={plans[name].title}
          steps={steps}
          status={run.status}
          pending={run.pending}
          error={run.error}
          onStepsChange={change}
          onApprove={() => void answer('approved')}
          onReject={() => void answer('rejected')}
        />
      </div>
    </DemoStage>
  );
}
