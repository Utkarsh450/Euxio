import { useState } from 'react';
import { DemoStage, RangeSetting, useDemoTicks } from '@/registry/demo-kit';
import { AgentEvals } from './agent-evals.component';
import { agentEvalsMeta } from './agent-evals.meta';
import type { EvalCase } from './agent-evals.types';

const asks = [
  'Refunds a late order',
  'Finds bread without nuts',
  'Says no to a free cake',
  'Moves a delivery',
  'Answers in Polish',
  'Reads a blurry receipt',
  'Splits one bill',
  'Cancels a class',
];
const failures: Readonly<Record<number, string>> = {
  7: 'It cancelled the class of the week after.',
  13: 'It missed the total, which was folded.',
  26: 'It offered half a cake instead.',
  41: 'It added walnuts as an extra.',
};
const failedBefore = new Set([5, 13, 18, 29, 33, 41]);
const COUNT = 48;

const finished: readonly EvalCase[] = Array.from({ length: COUNT }, (_, index) => ({
  id: String(index),
  name: `${asks[index % asks.length]} ${Math.floor(index / asks.length) + 1}`,
  result: failures[index] ? 'failed' : 'passed',
  before: failedBefore.has(index) ? 'failed' : 'passed',
  ...(failures[index] ? { detail: failures[index] } : {}),
}));

export function AgentEvalsDemo() {
  const [atOnce, setAtOnce] = useState(4);
  const [playing, setPlaying] = useState(true);
  const [done, setDone] = useState(20);
  const ref = useDemoTicks(700, () => {
    // It rests at the end, so people can look around.
    if (playing) setDone((now) => (now >= COUNT + atOnce * 24 ? 0 : now + atOnce));
  });
  return (
    <DemoStage
      name={agentEvalsMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <RangeSetting
          label="At once"
          min={1}
          max={8}
          step={1}
          value={atOnce}
          onChange={setAtOnce}
        />
      }
    >
      <div ref={ref} className="flex max-h-full w-full justify-center overflow-y-auto p-1">
        <AgentEvals
          title="Shop assistant, version 14"
          cases={finished.map((one, index) => {
            if (index < done) return one;
            return { ...one, result: index < done + atOnce ? 'running' : 'queued' };
          })}
        />
      </div>
    </DemoStage>
  );
}
