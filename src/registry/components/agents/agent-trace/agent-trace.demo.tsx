import { useEffect, useState } from 'react';
import { DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentTrace } from './agent-trace.component';
import { lastBeat, stepsAt } from './agent-trace.demo.data';
import { agentTraceMeta } from './agent-trace.meta';

export function AgentTraceDemo() {
  const [beat, setBeat] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [fails, setFails] = useState(false);
  const running = playing && beat < lastBeat;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setBeat(beat + 1), beat % 2 === 0 ? 1500 : 350);
    return () => clearTimeout(timer);
  }, [running, beat]);

  return (
    <DemoStage
      name={agentTraceMeta.name}
      playing={running}
      onPlayingChange={(next) => {
        if (next && beat >= lastBeat) setBeat(0);
        setPlaying(next);
      }}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="h-64 w-full max-w-80 @2xl:h-80 @2xl:max-w-md">
        <AgentTrace label="What the agent did" steps={stepsAt(beat, fails)} />
      </div>
    </DemoStage>
  );
}
