import { useEffect, useState } from 'react';
import type { AgentIdentity } from '@/registry/core/agent-status';
import type { PixelActivity } from '@/registry/core/pixel-mark';
import { DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { LiveRuns } from './live-runs.component';
import { liveRunsMeta } from './live-runs.meta';
import type { LiveRun } from './live-runs.types';

const scout: AgentIdentity = { id: 'scout', name: 'Scout', color: '#0b7f7f' };
const writer: AgentIdentity = { id: 'writer', name: 'Writer', color: '#c2316a' };
const builder: AgentIdentity = { id: 'builder', name: 'Builder', color: '#3a62b8' };

/** What a run does, and until which second. */
type Part = readonly [until: number, activity: PixelActivity, note: string];
interface Plan {
  id: string;
  title: string;
  agent: AgentIdentity;
  start: number;
  isMine?: boolean;
  parts: readonly Part[];
}
const plans: readonly Plan[] = [
  {
    id: 'prices',
    title: 'Compare oat milk prices',
    agent: scout,
    start: 6,
    isMine: true,
    parts: [
      [18, 'searching', 'Reading supplier 7 of 12'],
      [26, 'writing', 'Putting the table together'],
      [999, 'done', '12 suppliers compared'],
    ],
  },
  {
    id: 'flaky',
    title: 'Fix the flaky checkout test',
    agent: builder,
    start: 131,
    isMine: true,
    parts: [
      [140, 'thinking', 'Looking for what the failures share'],
      [150, 'writing', 'Changing checkout.spec.ts'],
      [999, 'waiting', 'Wants to run the tests 200 times'],
    ],
  },
  {
    id: 'invoice',
    title: 'Pay the Nordmilk invoice',
    agent: writer,
    start: 41,
    parts: [[999, 'waiting', 'Asks for your OK: €1,240']],
  },
  {
    id: 'digest',
    title: 'Morning digest',
    agent: writer,
    start: 44,
    parts: [[1, 'done', 'Sent to 8 people']],
  },
  {
    id: 'import',
    title: 'Import the old customer list',
    agent: builder,
    start: 312,
    parts: [[1, 'failed', 'Row 1,204 has no email']],
  },
];
/** Always the same for one moment, and never twice the same in a row. */
const busyAt = (id: string, second: number) =>
  Math.abs(Math.sin((id.length * 7 + second) * 2.399) * Math.cos(second * 0.71 + id.length));

function runAt({ parts, start, ...plan }: Plan, clock: number, hangs: boolean): LiveRun {
  const now = start + clock;
  const [until, activity, note] = parts.find(([end]) => now < end) ??
    parts.at(-1) ?? [0, 'queued' as const, ''];
  const isStanding = activity === 'waiting' || activity === 'done' || activity === 'failed';
  const before = parts.findLast(([end]) => end <= now)?.[0] ?? start;
  // A finished run keeps the time and the pulse it ended with.
  const seconds = isStanding ? Math.max(start, before) : Math.min(now, until);
  const pulse = Array.from({ length: 22 }, (_, index) => {
    const second = seconds - 21 + index;
    return hangs && plan.id === 'prices' && index > 12 ? 0 : busyAt(plan.id, second);
  });
  return { ...plan, activity, note, seconds, pulse };
}

export function LiveRunsDemo() {
  const [clock, setClock] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hangs, setHangs] = useState(false);
  useEffect(() => {
    if (!playing) return undefined;
    // It starts over when everything has come to an end.
    const timer = setInterval(() => setClock((now) => (now + 1) % 34), 1000);
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <DemoStage
      soft
      name={liveRunsMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <SwitchSetting
          label="One gets stuck"
          note="While it searches"
          checked={hangs}
          onChange={setHangs}
        />
      }
    >
      <LiveRuns
        runs={plans.map((plan) => runAt(plan, clock, hangs))}
        // A real app opens the run here.
        onOpen={() => {}}
      />
    </DemoStage>
  );
}
