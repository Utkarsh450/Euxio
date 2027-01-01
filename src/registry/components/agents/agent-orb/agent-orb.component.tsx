import { useMemo, useRef } from 'react';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createOrb } from './agent-orb.engine';
import type { AgentOrbProps } from './agent-orb.types';

const spoken = {
  idle: 'Ready',
  listening: 'Listening',
  thinking: 'Thinking',
  speaking: 'Speaking',
  done: 'Done',
} as const;
const sky = ['#4d7cdc', '#8fb0f2'] as const;

/** What an assistant is doing, as a ball of grains. It opens, unwinds, speaks, and ends as a tick. */
export function AgentOrb({
  state,
  level,
  words = spoken,
  colors = sky,
  count = 6400,
  className,
  ...props
}: AgentOrbProps) {
  const host = useRef<HTMLDivElement>(null);
  const [near, far] = colors;
  const settings = useMemo(
    () => ({
      state,
      level,
      colors: [near, far] as const,
      count: Math.round(Math.min(20_000, Math.max(60, count))),
    }),
    [state, level, near, far, count],
  );
  useStage(host, createOrb, settings);
  return (
    <div {...props} className={cn('relative size-64 max-w-full', className)}>
      <div ref={host} aria-hidden className="absolute inset-0" />
      <output className="sr-only">{words[state]}</output>
    </div>
  );
}
