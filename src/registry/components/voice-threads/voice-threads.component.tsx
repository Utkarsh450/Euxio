import { useMemo } from 'react';
import { useCanvasEngine } from '@/registry/core/canvas-engine';
import { cn } from '@/registry/core/utils';
import { createVoiceThreads } from './voice-threads.engine';
import type { VoiceThreadsProps } from './voice-threads.types';

const palette = ['#ff7a59', '#c65bd6', '#4c7dff'] as const;
const spoken = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
} as const;

/** Shows what a voice assistant is doing. It opens with the voice, and turns while it thinks. */
export function VoiceThreads({
  state,
  level,
  words = spoken,
  colors = palette,
  threads = 30,
  className,
  ...props
}: VoiceThreadsProps) {
  const settings = useMemo(
    () => ({ state, level, colors, threads }),
    [state, level, colors, threads],
  );
  const { host, canvas } = useCanvasEngine(createVoiceThreads, settings);
  return (
    <div {...props} className={cn('relative size-64 max-w-full', className)}>
      <div ref={host} aria-hidden className="absolute inset-0">
        <canvas ref={canvas} className="absolute inset-0 size-full" />
      </div>
      <output className="sr-only">{words[state]}</output>
    </div>
  );
}
