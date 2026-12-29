import { useEffect, useState } from 'react';
import { DemoStage, RangeSetting, SwitchSetting } from '@/registry/demo-kit';
import { AgentBudget } from './agent-budget.component';
import { agentBudgetMeta } from './agent-budget.meta';
import { spentOn } from './agent-budget.money';

/** What one step of the run costs, in cents, and how many calls it makes. */
const costs = [
  { id: 'opus', label: 'Claude Opus 5.6', cents: 31, calls: 2 },
  { id: 'haiku', label: 'Claude Haiku 5.5', cents: 4, calls: 9 },
  { id: 'search', label: 'Web search', cents: 5, calls: 6 },
  { id: 'browser', label: 'Browser', cents: 10, calls: 1 },
];
const START = 13;

export function AgentBudgetDemo() {
  const [step, setStep] = useState(START);
  const [limit, setLimit] = useState(10);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const [mayRaise, setMayRaise] = useState(true);
  const lines = costs.map(({ id, label, cents, calls }) => ({
    id,
    label,
    note: `${calls * step} calls`,
    amount: (cents * step) / 100,
  }));
  const stopped = spentOn(lines) >= limit;

  useEffect(() => {
    if (!playing || stopped || ended) return undefined;
    const timer = setTimeout(() => setStep(step + 1), 900);
    return () => clearTimeout(timer);
  }, [playing, stopped, ended, step]);

  return (
    <DemoStage
      soft
      name={agentBudgetMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <RangeSetting
            label="Limit"
            min={5}
            max={60}
            unit=" dollars"
            value={limit}
            onChange={setLimit}
          />
          <SwitchSetting label="May raise it" checked={mayRaise} onChange={setMayRaise} />
        </>
      }
    >
      <AgentBudget
        title="Compare 40 vendors"
        lines={lines}
        limit={limit}
        status={ended ? 'done' : 'running'}
        {...(mayRaise && { onLimitChange: setLimit })}
        onStop={() => setEnded(true)}
      />
    </DemoStage>
  );
}
