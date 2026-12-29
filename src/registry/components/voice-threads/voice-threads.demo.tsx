import { useState } from 'react';
import { ChoiceSetting, DemoStage, RangeSetting } from '@/registry/demo-kit';
import { VoiceThreads } from './voice-threads.component';
import { voiceThreadsMeta } from './voice-threads.meta';
import type { VoiceState } from './voice-threads.types';

const states = [
  { value: 'idle', label: 'Ready' },
  { value: 'listening', label: 'Listening' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'speaking', label: 'Speaking' },
] as const;
const palettes = [
  { value: 'ink', label: 'Ink', color: 'var(--color-foreground)' },
  { value: 'sea', label: 'Sea', color: '#0ea5a5' },
  { value: 'ember', label: 'Ember', color: '#f0522e' },
  { value: 'moss', label: 'Moss', color: '#4d8b31' },
] as const;
const colors: Readonly<Record<(typeof palettes)[number]['value'], readonly string[]>> = {
  ink: [],
  sea: ['#1fb89a', '#0e8fc0'],
  ember: ['#ffab2e', '#e8431f'],
  moss: ['#9cc83c', '#2f7d4f'],
};

/** Rises and falls like speech, with short pauses. A real app gives the level of the microphone. */
function pretend(): number {
  const now = performance.now() / 1000;
  const sentence = Math.max(0, Math.sin(now * 1.1) + 0.55);
  return Math.min(
    1,
    sentence * (0.35 + 0.35 * Math.abs(Math.sin(now * 7.3) + 0.4 * Math.sin(now * 17))),
  );
}

export function VoiceThreadsDemo() {
  const [state, setState] = useState<VoiceState>('listening');
  const [look, setLook] = useState<keyof typeof colors>('ink');
  const [threads, setThreads] = useState(30);
  const label = states.find(({ value }) => value === state)?.label;
  return (
    <DemoStage
      enlarge="center"
      name={voiceThreadsMeta.name}
      settings={
        <>
          <ChoiceSetting label="State" options={states} value={state} onChange={setState} />
          <ChoiceSetting label="Colors" options={palettes} value={look} onChange={setLook} />
          <RangeSetting label="Threads" min={8} max={48} value={threads} onChange={setThreads} />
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
        <VoiceThreads
          state={state}
          level={pretend}
          colors={colors[look]}
          threads={threads}
          className="size-64"
        />
        <span aria-hidden className="text-sm font-medium text-muted-foreground">
          {label}
        </span>
      </button>
    </DemoStage>
  );
}
