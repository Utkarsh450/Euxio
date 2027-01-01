import { agentCard } from '@/registry/core/agent-status';

export const voiceFieldStyles = {
  root: `${agentCard} relative isolate h-52 w-full max-w-lg overflow-hidden`,
  canvas: 'z-0 text-(--voice)',
  head: 'relative z-1 flex items-start justify-between gap-4 p-5 pb-0',
  /* Two lines stay free of the hill. Longer texts show their end. */
  text: 'flex max-h-15 min-w-0 flex-col justify-end overflow-hidden text-lg leading-7.5 font-medium text-pretty',
  hint: 'text-muted-foreground',
  word: 'motion-safe:animate-[voice-land_0.3s_0.55s_both]',
  time: 'flex shrink-0 items-center gap-1.5 pt-1.5 text-sm text-muted-foreground tabular-nums',
  light: 'size-2 rounded-full bg-foreground/25',
  on: 'bg-(--voice) shadow-[0_0_10px_var(--voice)] motion-safe:animate-pulse',
  button:
    'absolute right-4 bottom-4 z-1 flex size-12 cursor-pointer items-center justify-center rounded-full bg-foreground text-background shadow-[0_4px_16px_rgb(0_0_0/0.25)] outline-none transition-transform duration-150 hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95 motion-reduce:transition-none *:[svg]:size-5',
} as const;
