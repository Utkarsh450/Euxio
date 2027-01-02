import { Mic, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { ChoiceSetting, DemoStage, pretendVoice, RangeSetting } from '@/registry/demo-kit';
import { VoiceBeads } from './voice-beads.component';
import { voiceBeadsMeta } from './voice-beads.meta';
import type { BeadsState } from './voice-beads.types';

const states = [
  { value: 'idle', label: 'Ready' },
  { value: 'listening', label: 'Listening' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'speaking', label: 'Speaking' },
  { value: 'done', label: 'Done' },
] as const;
const lines = {
  idle: 'Ask me anything',
  listening: 'Set a timer for ten minutes',
  thinking: 'One moment',
  speaking: 'Ten minutes, starting now',
  done: 'Your timer is running',
} as const;
const palettes = [
  { value: 'candy', label: 'Candy', color: '#ff4d94' },
  { value: 'sea', label: 'Sea', color: '#14b8c4' },
  { value: 'pearl', label: 'Pearl', color: '#c9ccd6' },
] as const;
const colors = {
  candy: ['#22c7ff', '#4d6bff', '#b04dff', '#ff4d94', '#ff8a2b', '#ffd02e'],
  sea: ['#1f7bff', '#14b8c4', '#2fd18b', '#6f7dff'],
  pearl: ['#f2f3f7', '#b9bdc9', '#e6dccf', '#8f95a6'],
} as const;
const round =
  'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-94 *:[svg]:size-5';

export function VoiceBeadsDemo() {
  const [state, setState] = useState<BeadsState>('listening');
  const [look, setLook] = useState<keyof typeof colors>('candy');
  const [depth, setDepth] = useState(20);
  const isOn = state !== 'idle';
  const next = states[(states.findIndex(({ value }) => value === state) + 1) % states.length];
  return (
    <DemoStage
      name={voiceBeadsMeta.name}
      settings={
        <>
          <ChoiceSetting label="State" options={states} value={state} onChange={setState} />
          <ChoiceSetting label="Colors" options={palettes} value={look} onChange={setLook} />
          <RangeSetting
            label="Depth"
            min={8}
            max={40}
            step={2}
            unit=" px"
            value={depth}
            onChange={setDepth}
          />
        </>
      }
    >
      <VoiceBeads
        state={state}
        level={pretendVoice}
        colors={colors[look]}
        depth={depth}
        className="flex h-42 w-full max-w-lg flex-col justify-between p-4"
      >
        <span className="grid px-2 pt-1 *:col-start-1 *:row-start-1">
          <AnimatePresence initial={false}>
            <motion.span
              key={state}
              initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}
              className={isOn ? 'text-lg font-medium' : 'text-lg text-muted-foreground'}
            >
              {lines[state]}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="mb-6 flex items-center gap-2">
          <button
            type="button"
            aria-label="Add a file"
            className={`${round} mr-auto bg-foreground/7 backdrop-blur-sm hover:bg-foreground/12`}
          >
            <Plus aria-hidden />
          </button>
          {isOn && (
            <button
              type="button"
              aria-label="Stop"
              onClick={() => {
                playSound('off');
                setState('idle');
              }}
              className={`${round} bg-foreground/7 backdrop-blur-sm hover:bg-foreground/12`}
            >
              <X aria-hidden />
            </button>
          )}
          <button
            type="button"
            aria-label={isOn ? `Go on to ${next?.label.toLowerCase()}` : 'Start talking'}
            onClick={() => {
              playSound(isOn ? 'tick' : 'on');
              setState(next?.value ?? 'idle');
            }}
            className={`${round} bg-foreground text-background`}
          >
            <Mic aria-hidden />
          </button>
        </span>
      </VoiceBeads>
    </DemoStage>
  );
}
