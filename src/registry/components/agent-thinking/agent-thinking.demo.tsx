import { useState } from 'react';
import { DemoStage, RangeSetting, useDemoTicks } from '@/registry/demo-kit';
import { AgentThinking } from './agent-thinking.component';
import { agentThinkingMeta } from './agent-thinking.meta';

const all = [
  'They want to move Friday’s dinner, but only four of the nine have answered.',
  'Checking the calendar: Thursday clashes with Mira’s train at 18:40.',
  'Saturday works for everyone who answered. The place is closed for a wedding though.',
  'Looking for another table within ten minutes on foot.',
  'Two are free at eight. One of them has nothing without nuts, and Jon is allergic.',
  'So it is the one by the bridge. I will hold the table, and ask before I write to the group.',
].map((text, index) => ({ id: String(index), text }));

export function AgentThinkingDemo() {
  const [pace, setPace] = useState(2);
  const [playing, setPlaying] = useState(true);
  const [ticks, setTicks] = useState(2);
  const ref = useDemoTicks(1000, () => {
    if (playing) setTicks((now) => now + 1);
  });
  // It thinks, rests a while so people can open it, and starts again.
  const round = ticks % (all.length * pace + 8);
  const count = Math.min(all.length, Math.floor(round / pace) + 1);
  const running = round < all.length * pace;
  return (
    <DemoStage
      name={agentThinkingMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <RangeSetting
          label="A thought every"
          min={1}
          max={5}
          step={1}
          unit="s"
          value={pace}
          onChange={setPace}
        />
      }
    >
      <div ref={ref} className="flex h-full max-h-80 w-full max-w-md flex-col overflow-y-auto pt-8">
        <p className="mb-3 ml-auto max-w-[80%] rounded-2xl bg-secondary px-4 py-2.5 text-sm text-secondary-foreground">
          Can you move Friday’s dinner?
        </p>
        <AgentThinking
          thoughts={all.slice(0, count)}
          running={running}
          seconds={running ? round : all.length * pace}
        />
        {!running && (
          <p className="mt-3 text-sm leading-relaxed">
            Saturday at eight by the bridge works for everyone who answered. Shall I tell the group?
          </p>
        )}
      </div>
    </DemoStage>
  );
}
