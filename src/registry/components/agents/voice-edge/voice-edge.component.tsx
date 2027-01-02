import { useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createEdge } from './voice-edge.engine';
import type { VoiceEdgeProps } from './voice-edge.types';

const spoken = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  done: 'Done',
} as const;
const dusk = ['#4d7cff', '#8a5cff', '#ff4f9a', '#ff9a3d', '#ff5fb0'] as const;

/** Put it around anything. Your voice runs along its edge from below, and the answer from above. */
export function VoiceEdge({
  state,
  level,
  colors = dusk,
  round = 28,
  words = spoken,
  className,
  style,
  children,
  ...props
}: VoiceEdgeProps) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useMemo(() => ({ state, level, colors, round }), [state, level, colors, round]);
  useStage(host, createEdge, settings);
  return (
    <div
      {...props}
      style={{ borderRadius: round, ...style }}
      className={cn('relative isolate bg-card text-foreground dark:bg-[#111114]', className)}
    >
      <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 -z-1" />
      {children}
      <output className="sr-only">{words[state]}</output>
    </div>
  );
}
