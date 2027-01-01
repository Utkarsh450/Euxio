import { agentCard } from '@/registry/core/agent-status';

export const liveRunsStyles = {
  root: `${agentCard} @container w-full max-w-xl overflow-clip p-2 text-sm leading-5.5`,
  head: 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-3 pt-2.5 pb-3',
  title: 'text-[0.9375rem] font-medium',
  summary: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  filters: 'flex rounded-full bg-muted p-1',
  filter:
    'relative flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground',
  chosen:
    'absolute inset-0 rounded-full bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.1)] dark:bg-foreground/14 dark:shadow-none',
  count: 'relative font-normal tabular-nums opacity-70',
  row: 'overflow-hidden',
  run: 'flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-2xl px-3 py-2 text-left transition-colors duration-150 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  words: 'min-w-0 grow',
  name: 'block truncate leading-5 font-medium data-over:font-normal data-over:text-muted-foreground',
  note: 'block truncate text-[0.8125rem] leading-5 text-muted-foreground',
  asks: 'text-[#7a4b00] dark:text-[#ffd27a]',
  stuck: 'text-[#b3191d] dark:text-[#ffb0b0]',
  pulse: 'h-3.75 shrink-0 @max-md:hidden',
  time: 'w-12 shrink-0 text-right text-muted-foreground tabular-nums',
  empty: 'px-3 py-6 text-center text-muted-foreground',
} as const;
