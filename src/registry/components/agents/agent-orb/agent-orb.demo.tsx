import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { AgentOrb } from './agent-orb.component';
import { agentOrbMeta } from './agent-orb.meta';
import type { OrbState } from './agent-orb.types';

const states = [
  { value: 'idle', label: 'Ready' },
  { value: 'listening', label: 'Listening' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'speaking', label: 'Speaking' },
  { value: 'done', label: 'Done' },
] as const;
const palettes = [
  { value: 'sky', label: 'Sky', color: '#4d7cdc' },
  { value: 'mint', label: 'Mint', color: '#12a58a' },
  { value: 'ember', label: 'Ember', color: '#f0522e' },
  { value: 'stone', label: 'Stone', color: '#85858f' },
] as const;
const colors = {
  sky: ['#4d7cdc', '#8fb0f2'],
  mint: ['#12a58a', '#7fd6a4'],
  ember: ['#f0522e', '#ffab2e'],
  stone: ['#71717c', '#a9a9b3'],
} as const;

/** Rises and falls like speech, with short pauses. A real app gives the level of the microphone. */
function pretend(): number {
  const now = performance.now() / 1000;
  const sentence = Math.max(0, Math.sin(now * 1.1) + 0.6);
  return Math.min(
    1,
    sentence * (0.35 + 0.4 * Math.abs(Math.sin(now * 7.3) + 0.4 * Math.sin(now * 17))),
  );
}

export function AgentOrbDemo() {
  const [state, setState] = useState<OrbState>('listening');
  const [look, setLook] = useState<keyof typeof colors>('sky');
  const [count, setCount] = useState(6400);
  const label = states.find(({ value }) => value === state)?.label;
  return (
    <DemoStage
      name={agentOrbMeta.name}
      settings={
        <>
          <ChoiceSetting label="State" options={states} value={state} onChange={setState} />
          <ChoiceSetting label="Colors" options={palettes} value={look} onChange={setLook} />
          <RangeSetting
            label="Grains"
            min={600}
            max={12_000}
            step={200}
            value={count}
            onChange={setCount}
          />
        </>
      }
    >
      <button
        type="button"
        aria-label={`${label}. Go to the next state`}
        // The demo goes through the states, one with each press.
        onClick={() => {
          const at = states.findIndex(({ value }) => value === state);
          setState(states[(at + 1) % states.length]?.value ?? 'idle');
        }}
        className="flex cursor-pointer flex-col items-center rounded-3xl px-4 pb-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <AgentOrb
          state={state}
          level={pretend}
          colors={colors[look]}
          count={count}
          className="size-64 @2xl:size-84"
        />
        <span aria-hidden className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
      </button>
    </DemoStage>
  );
}
