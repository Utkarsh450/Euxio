import { useState } from 'react';
import { DemoStage, RangeSetting, SwitchSetting, useDemoTicks } from '@/registry/demo-kit';
import { AgentCrew } from './agent-crew.component';
import { historyAt, lead, membersAt, ROUND } from './agent-crew.demo.data';
import { agentCrewMeta } from './agent-crew.meta';

export function AgentCrewDemo() {
  const [tick, setTick] = useState(17);
  const [open, setOpen] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [pace, setPace] = useState(1);
  const ref = useDemoTicks(700 / pace, () => {
    if (playing) setTick((now) => (now + 1) % ROUND);
  });
  return (
    <DemoStage
      name={agentCrewMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <SwitchSetting label="Open" checked={open} onChange={setOpen} />
          <RangeSetting
            label="Pace"
            min={0.5}
            max={4}
            step={0.5}
            unit="×"
            value={pace}
            onChange={setPace}
          />
        </>
      }
    >
      <div ref={ref} className="h-88 w-full max-w-md pt-4">
        <AgentCrew
          lead={lead}
          task={tick < 28 ? 'Moving to the new till' : 'Bringing over the regulars'}
          members={membersAt(tick)}
          history={historyAt(tick)}
          seconds={64 + tick * 3}
          cost={`$${(0.19 + tick * 0.006).toFixed(2)}`}
          open={open}
          onOpenChange={setOpen}
        />
      </div>
    </DemoStage>
  );
}
