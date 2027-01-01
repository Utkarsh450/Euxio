import { agentCard } from '@/registry/core/agent-status';

export const agentContextStyles = {
  root: `${agentCard} w-full max-w-md p-5 text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'flex items-start justify-between gap-3',
  title: 'truncate text-[0.9375rem] font-medium',
  used: 'shrink-0 text-muted-foreground tabular-nums',
  usedNow: 'font-medium text-foreground',
  bar: 'mt-3.5 mb-3 flex h-3 gap-0.5 overflow-hidden rounded-full bg-foreground/10',
  piece: 'h-full min-w-0.5 transition-opacity duration-150',
  list: '-mx-2',
  row: 'overflow-hidden',
  part: 'group/part flex min-h-10 items-center gap-2.5 rounded-xl py-1 pr-1 pl-2 transition-colors duration-150 hover:bg-muted',
  swatch: 'size-2.5 shrink-0 rounded-full',
  icon: 'flex shrink-0 text-muted-foreground *:[svg]:size-4',
  label: 'min-w-0 truncate',
  note: 'min-w-0 truncate text-[0.8125rem] text-muted-foreground',
  tokens: 'ml-auto shrink-0 pr-1 text-muted-foreground tabular-nums',
  remove:
    'relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,opacity] duration-150 outline-none before:absolute before:-inset-1 hover:bg-foreground/7 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring pointer-fine:opacity-0 pointer-fine:group-hover/part:opacity-100',
  stays: 'size-7 shrink-0',
  foot: 'mt-3 flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-muted py-1.5 pr-1.5 pl-4',
  words: 'font-medium text-pretty',
} as const;
