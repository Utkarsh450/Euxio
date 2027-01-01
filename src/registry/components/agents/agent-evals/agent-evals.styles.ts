import { agentCard } from '@/registry/core/agent-status';

export const agentEvalsStyles = {
  root: `${agentCard} w-full max-w-md p-4 text-sm leading-5.5`,
  head: 'flex items-start justify-between gap-3',
  title: 'text-[0.9375rem] font-medium text-pretty',
  count: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  score: 'flex flex-col items-end',
  number: 'text-3xl leading-8 font-semibold tracking-[-0.04em]',
  change: 'text-[0.8125rem] leading-5 tabular-nums',
  better: 'text-emerald-800 dark:text-emerald-300',
  worse: 'text-red-700 dark:text-red-300',
  grid: 'mx-0 mt-4 grid min-w-0 border-0 p-0 grid-cols-[repeat(auto-fill,minmax(1.5rem,1fr))] gap-1',
  square:
    'relative flex aspect-square cursor-pointer items-center justify-center rounded-md outline-none transition-[background-color,box-shadow,opacity,scale] duration-300 hover:scale-108 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-card *:[svg]:size-3.5 motion-reduce:transition-none',
  dim: 'opacity-25',
  passed: 'bg-emerald-600/22 text-emerald-900 dark:bg-emerald-400/22 dark:text-emerald-200',
  failed: 'bg-[#c8292d] text-white',
  running: 'bg-[#4d7cdc] shadow-[0_0_14px_rgb(77_124_220/0.8)] motion-safe:animate-pulse',
  queued: 'bg-foreground/7',
  fixed: 'bg-emerald-700 text-white dark:bg-emerald-600',
  filters: 'mt-4 flex flex-wrap gap-1.5',
  filter:
    'relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground/6 px-3 text-[0.8125rem] font-medium outline-none transition-colors duration-150 before:absolute before:-inset-y-1.5 before:inset-x-0 hover:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background',
  /* Room for two lines, so nothing below jumps while you look around. */
  detail: 'mt-3 min-h-11 text-[0.8125rem] leading-5.5 text-pretty',
  name: 'font-medium',
  quiet: 'text-muted-foreground',
} as const;
