import { agentCard } from '@/registry/core/agent-status';

export const agentConnectionsStyles = {
  root: `${agentCard} @container w-full max-w-lg overflow-clip p-2 text-sm leading-5.5`,
  head: 'flex min-h-14 items-center justify-between gap-3 pt-1 pr-2 pb-2 pl-3',
  title: 'truncate text-[0.9375rem] font-medium',
  count: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  server: 'rounded-2xl transition-colors duration-200 data-open:bg-muted',
  row: 'flex min-h-16 items-center gap-3 py-2 pr-2 pl-3',
  icon: 'relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.09)] dark:bg-foreground/6 dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1)] *:[svg]:size-5 data-off:grayscale data-off:opacity-60',
  /* The whole name opens the list, so it is easy to hit. */
  open: 'flex min-w-0 grow cursor-pointer items-center gap-2 rounded-lg py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default',
  name: 'block truncate leading-5 font-medium',
  state:
    'mt-0.5 flex items-start gap-2 text-[0.8125rem] leading-4.5 *:[svg]:mt-0.5 text-muted-foreground',
  failed: 'text-[#b3191d] dark:text-[#ffb0b0]',
  arrow:
    'ml-auto size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none data-open:rotate-180',
  switch:
    'relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-foreground/18 transition-[background-color,box-shadow] duration-200 outline-none before:absolute before:top-0.5 before:left-0.5 before:size-5 before:rounded-full before:bg-white before:shadow-[0_1px_2px_rgb(0_0_0/0.25)] before:transition-transform before:duration-200 after:absolute after:-inset-2.5 checked:bg-[#4d7cdc] checked:shadow-[0_0_18px_-1px_rgb(77_124_220/0.7)] checked:before:translate-x-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card motion-reduce:before:transition-none',
  tools: 'px-2 pb-2',
  tool: 'flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl py-1.5 pr-1 pl-2',
  toolWords: 'min-w-0 grow basis-40',
  toolName: 'block truncate font-mono text-[0.8125rem] leading-5',
  about: 'block text-[0.8125rem] leading-4.5 text-pretty text-muted-foreground',
  choices: 'flex shrink-0 rounded-full bg-foreground/7 p-0.75',
  choice:
    'relative flex h-7 cursor-pointer items-center rounded-full px-2.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors duration-150 has-checked:text-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
  chosen:
    'absolute inset-0 rounded-full bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.1)] dark:bg-foreground/14 dark:shadow-none',
  empty: 'px-3 pb-4 text-pretty text-muted-foreground',
} as const;
