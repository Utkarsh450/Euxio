import { AudioLines, Check, LoaderCircle, Mic, Volume2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ChoiceSetting, DemoStage, pretendVoice } from '@/registry/demo-kit';
import { VoiceEdge } from './voice-edge.component';
import { voiceEdgeMeta } from './voice-edge.meta';
import type { EdgeState } from './voice-edge.types';

const states = [
  { value: 'idle', label: 'Ready' },
  { value: 'listening', label: 'Listening' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'speaking', label: 'Speaking' },
  { value: 'done', label: 'Done' },
] as const;
const lines = {
  idle: 'What can I do for you?',
  listening: '“Move my dentist to a morning next week.”',
  thinking: 'Looking at your mornings',
  speaking: 'Tuesday at nine is free. Shall I take it?',
  done: 'Booked for Tuesday, nine o’clock',
} as const;
const icons = {
  idle: Mic,
  listening: AudioLines,
  thinking: LoaderCircle,
  speaking: Volume2,
  done: Check,
};
const palettes = [
  { value: 'dusk', label: 'Dusk', color: '#8a5cff' },
  { value: 'sea', label: 'Sea', color: '#14b8c4' },
  { value: 'fire', label: 'Fire', color: '#ff6a2b' },
] as const;
const colors = {
  dusk: ['#4d7cff', '#8a5cff', '#ff4f9a', '#ff9a3d', '#ff5fb0'],
  sea: ['#1f7bff', '#14b8c4', '#2fd18b', '#3aa0ff', '#6f7dff'],
  fire: ['#ff3d2e', '#ff7a1a', '#ffc021', '#ff4f6d', '#d43bff'],
} as const;

export function VoiceEdgeDemo() {
  const [state, setState] = useState<EdgeState>('listening');
  const [look, setLook] = useState<keyof typeof colors>('dusk');
  const Icon = icons[state];
  const next = states[(states.findIndex(({ value }) => value === state) + 1) % states.length];
  return (
    <DemoStage
      name={voiceEdgeMeta.name}
      settings={
        <>
          <ChoiceSetting label="State" options={states} value={state} onChange={setState} />
          <ChoiceSetting label="Colors" options={palettes} value={look} onChange={setLook} />
        </>
      }
    >
      <VoiceEdge
        state={state}
        level={pretendVoice}
        colors={colors[look]}
        className="flex w-full max-w-84 items-center gap-4 py-5 pr-5 pl-6 @2xl:max-w-lg @2xl:py-8 @2xl:pr-7 @2xl:pl-8"
      >
        <span className="grid min-h-12 min-w-0 flex-1 items-center *:col-start-1 *:row-start-1">
          <AnimatePresence initial={false}>
            <motion.span
              key={state}
              initial={{ opacity: 0, y: 10, filter: 'blur(5px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -10, filter: 'blur(5px)' }}
              transition={{ duration: 0.34, ease: [0.2, 0, 0, 1] }}
              className="text-base font-medium text-pretty @2xl:text-xl"
            >
              {lines[state]}
            </motion.span>
          </AnimatePresence>
        </span>
        <button
          type="button"
          aria-label={`Go on to ${next?.label.toLowerCase()}`}
          onClick={() => setState(next?.value ?? 'idle')}
          className="flex size-13 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background transition duration-150 outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring active:scale-94"
        >
          <Icon
            aria-hidden
            className={state === 'thinking' ? 'size-5.5 motion-safe:animate-spin' : 'size-5.5'}
          />
        </button>
      </VoiceEdge>
    </DemoStage>
  );
}
