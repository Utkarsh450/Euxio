import { useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createBeads } from './voice-beads.engine';
import type { VoiceBeadsProps } from './voice-beads.types';

const spoken = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  done: 'Done',
} as const;
const candy = ['#22c7ff', '#4d6bff', '#b04dff', '#ff4d94', '#ff8a2b', '#ffd02e'] as const;

/** Put it around a prompt. Glass beads pour into it, and everything that is said shakes them up. */
export function VoiceBeads({
  state,
  level,
  colors = candy,
  depth = 20,
  round = 28,
  words = spoken,
  className,
  style,
  children,
  ...props
}: VoiceBeadsProps) {
  const host = useRef<HTMLDivElement>(null);
  const settings = useMemo(
    () => ({ state, level, colors, depth: Math.max(4, Math.min(44, depth)), round }),
    [state, level, colors, depth, round],
  );
  useStage(host, createBeads, settings);
  return (
    <div
      {...props}
      style={{ borderRadius: round, ...style }}
      className={cn(
        'relative isolate overflow-hidden bg-card text-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_18px_40px_-22px_rgb(0_0_0/0.35)] dark:bg-[#131316] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_0_1px_rgb(255_255_255/0.05)]',
        className,
      )}
    >
      <div ref={host} aria-hidden className="pointer-events-none absolute inset-0 -z-1" />
      {children}
      <output className="sr-only">{words[state]}</output>
    </div>
  );
}
