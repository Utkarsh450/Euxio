import { agentCard } from '@/registry/core/agent-status';

const tool =
  'relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-[color,background-color,opacity] duration-150 outline-none before:absolute before:-inset-1 hover:bg-foreground/7 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-3.5';

export const agentMemoryStyles = {
  root: `${agentCard} w-full max-w-md p-5 text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'mb-2.5',
  title: 'text-[0.9375rem] font-medium',
  count: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  panel: '-mx-2.5 -mb-2',
  list: 'max-h-88 overflow-y-auto overscroll-contain',
  row: 'overflow-hidden',
  item: 'group/item flex items-start gap-1 rounded-xl py-2 pr-1.5 pl-2.5 transition-colors duration-150 hover:bg-muted focus-within:bg-muted',
  words: 'min-w-0 grow',
  text: '-mx-1 block w-[calc(100%+0.5rem)] cursor-text rounded-md px-1 text-left text-pretty outline-none wrap-anywhere focus-visible:ring-2 focus-visible:ring-ring',
  /* It lies exactly over the text it replaces. 16 pixels on touch screens, or iPhones zoom in. */
  field:
    '-mx-1 block field-sizing-content w-[calc(100%+0.5rem)] resize-none rounded-md bg-card px-1 outline-2 outline-ring placeholder:text-muted-foreground dark:bg-background pointer-coarse:text-base',
  from: 'mt-0.5 flex items-center gap-1.5 text-[0.8125rem] leading-5 text-muted-foreground *:[svg]:size-3.5',
  fresh: 'rounded-full px-2 text-xs leading-5 font-semibold',
  forget: `${tool} pointer-fine:opacity-0 pointer-fine:group-hover/item:opacity-100 pointer-fine:group-focus-within/item:opacity-100`,
  add: 'flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-muted-foreground transition-colors duration-150 outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-4',
  adding: 'px-2.5 py-2.5',
  empty: 'px-2.5 py-3 text-pretty text-muted-foreground',
  undo: 'mt-3 flex min-h-12 items-center gap-2 rounded-2xl bg-muted py-1.5 pr-1.5 pl-4 text-muted-foreground',
  undoText: 'min-w-0 grow truncate',
} as const;
