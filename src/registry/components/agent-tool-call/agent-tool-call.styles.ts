import { agentCard } from '@/registry/core/agent-status';

/** The same white card as Agent approval, so both can stand in one conversation. */
export const agentToolCallStyles = {
  root: `${agentCard} @container w-full max-w-md text-sm leading-5.5`,
  head: 'relative flex min-h-12 w-full items-center gap-2.5 rounded-2xl py-2 pr-3 pl-2.5 text-left',
  /* Open in a narrow place, the state moves below, so a long name gets the width. */
  headOpen: '@max-sm:flex-wrap @max-sm:items-start',
  factsOpen: '@max-sm:order-last @max-sm:w-full @max-sm:pb-1 @max-sm:pl-10.5',
  toggle:
    'cursor-pointer outline-none transition-colors duration-150 hover:bg-foreground/2 focus-visible:ring-2 focus-visible:ring-ring',
  tile: 'flex size-7 shrink-0 items-center justify-center rounded-lg shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-foreground/5 dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.18)] *:[svg]:size-3.5',
  words: 'min-w-0 flex-1',
  name: 'block font-mono text-xs leading-5 font-medium',
  summary: 'block text-[0.8125rem] leading-5 text-muted-foreground',
  /* Closed it is one line each. Open, all of it can be read. */
  short: 'truncate',
  full: 'text-pretty wrap-anywhere',
  facts: 'flex shrink-0 items-center gap-2 text-[0.8125rem] text-muted-foreground tabular-nums',
  attempt: 'hidden @xs:inline',
  chevron:
    'size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
  chevronOpen: 'rotate-180',
  error:
    'mx-2 mb-2 flex items-start gap-2 rounded-lg bg-red-500/7 py-1.5 pr-1.5 pl-2.5 text-red-700 dark:text-red-300 *:[svg]:mt-1.5 *:[svg]:size-4 *:[svg]:shrink-0',
  errorText: 'max-h-40 min-w-0 grow overflow-auto py-1 text-pretty wrap-anywhere',
  retry:
    'relative inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-[0.8125rem] font-medium text-foreground outline-none transition duration-150 before:absolute before:-inset-2 hover:bg-background focus-visible:ring-2 focus-visible:ring-ring active:scale-97 *:[svg]:size-3',
  clip: 'overflow-clip rounded-b-[20px]',
  part: 'mx-4 border-t border-border/60 py-3',
  partHead: 'mb-1.5 flex h-5 items-center justify-between text-[0.8125rem] text-muted-foreground',
  copy: 'relative -mr-1 flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 outline-none before:absolute before:-inset-2 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-3',
  fields:
    'max-h-56 overflow-auto rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring',
  field: 'flex flex-col gap-x-3 py-1 @xs:flex-row',
  fieldName: 'shrink-0 font-mono text-xs leading-5 text-muted-foreground wrap-anywhere @xs:w-28',
  fieldText: 'min-w-0 text-[0.8125rem] leading-5 whitespace-pre-wrap wrap-anywhere',
  code: 'max-h-56',
  empty: 'text-[0.8125rem] leading-5 text-muted-foreground',
  done: 'flex text-emerald-700 dark:text-emerald-300 *:[svg]:size-4',
  group: 'w-full max-w-md',
  /* Light on purpose: once the work is done it is only a note between two messages. */
  groupHead:
    'relative -mx-1 flex min-h-9 max-w-full cursor-pointer items-center gap-2 rounded-lg px-1 text-left text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring',
  icons: 'flex shrink-0 -space-x-1.5',
  smallTile:
    'flex size-6 items-center justify-center rounded-[0.4375rem] bg-card shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.08)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.2)] *:[svg]:size-3',
  groupWords: 'min-w-0 font-medium',
  groupFacts: 'shrink-0 text-muted-foreground tabular-nums',
  groupFailed: 'shrink-0 text-red-700 dark:text-red-300',
  /* Room for the shadows, which the edge would cut off. */
  list: 'space-y-2 p-1 pt-1.5',
  groupClip: '-mx-1 overflow-clip',
} as const;
