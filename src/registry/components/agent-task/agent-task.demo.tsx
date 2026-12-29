import { useEffect, useState } from 'react';
import { DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentTask } from './agent-task.component';
import { agents, isStuck, lastTick, subtasksAt } from './agent-task.demo.data';
import { agentTaskMeta } from './agent-task.meta';

export function AgentTaskDemo() {
  const [tick, setTick] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [fails, setFails] = useState(false);
  const [rescued, setRescued] = useState(false);
  const [open, setOpen] = useState(true);
  const running = playing && tick < lastTick && !isStuck(tick, fails);

  function restart() {
    setTick(0);
    setRescued(false);
  }

  useEffect(() => {
    if (!running) return undefined;
    const timer = setTimeout(() => setTick(tick + 1), 500);
    return () => clearTimeout(timer);
  }, [running, tick]);

  return (
    <DemoStage
      name={agentTaskMeta.name}
      opensOver
      playing={running}
      onPlayingChange={(next) => {
        if (next && !running && (tick >= lastTick || isStuck(tick, fails))) restart();
        setPlaying(next);
      }}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="h-80 w-full max-w-96">
        <AgentTask
          title="Pricing page"
          priority="urgent"
          runtime={Math.floor(tick / 2)}
          agents={agents}
          subtasks={subtasksAt(tick, fails, rescued)}
          open={open}
          onOpenChange={setOpen}
          onRetry={() => {
            setFails(false);
            setRescued(true);
            setPlaying(true);
          }}
          actions={[
            { id: 'restart', label: 'Start again', onSelect: restart },
            { id: 'pause', label: 'Pause', onSelect: () => setPlaying(false) },
            { id: 'finish', label: 'Skip to the end', onSelect: () => setTick(lastTick) },
          ]}
        />
      </div>
    </DemoStage>
  );
}
