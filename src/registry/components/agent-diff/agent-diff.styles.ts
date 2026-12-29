import { agentCard } from '@/registry/core/agent-status';

const tool =
  'relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color] duration-150 before:absolute before:-inset-y-2 before:inset-x-0 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-default aria-disabled:hover:bg-transparent *:[svg]:size-4';

export const agentDiffStyles = {
  root: `${agentCard} w-full max-w-md text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'flex min-h-13 items-center gap-2.5 py-2.5 pr-2.5 pl-4',
  heading: 'min-w-0 grow',
  title: 'text-[0.9375rem] font-medium',
  empty: 'px-4 py-4 text-muted-foreground',
  counts: 'inline-flex shrink-0 gap-1.5 text-[0.8125rem] leading-5 tabular-nums',
  plus: 'text-emerald-700 dark:text-emerald-300',
  minus: 'text-red-700 dark:text-red-300',
  /* The only part that scrolls, so the buttons stay in sight. */
  list: 'relative max-h-80 overflow-x-clip overflow-y-auto overscroll-contain border-t border-border/60 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset max-sm:max-h-56',
  /* Without the buttons below, the list is the end of the card. */
  listEnd: 'rounded-b-[20px]',
  file: 'outline-none not-first:border-t not-first:border-border/60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  /* Stays on top while its lines scroll by. */
  fileHead: 'sticky top-0 z-1 flex items-center gap-1 bg-card pr-2',
  toggle:
    'group/file flex min-h-12 min-w-0 grow cursor-pointer items-center gap-2.5 py-2 pl-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  fileIcon: 'size-4 shrink-0 text-muted-foreground',
  words: 'min-w-0 grow',
  name: 'block truncate font-medium',
  place: 'block truncate text-[0.8125rem] leading-5 text-muted-foreground',
  /* All of a long name and path, as soon as the file is open. */
  whole: 'overflow-visible whitespace-normal wrap-anywhere',
  chevron:
    'size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover/file:text-foreground motion-reduce:transition-none',
  chevronOpen: 'rotate-90',
  tools: 'flex shrink-0 items-center',
  tool,
  answer: 'pr-0.5 pl-1.5 max-sm:gap-0',
  /* On a phone the shape is enough to see. Screen readers still get the word. */
  answerWord: 'max-sm:sr-only',
  clip: 'overflow-clip',
  lines: 'pb-1 font-mono text-xs leading-5 [tab-size:2]',
  line: 'grid grid-cols-[2.75rem_1rem_minmax(0,1fr)] pr-3',
  number: 'pr-2 text-right text-foreground/60 select-none tabular-nums',
  sign: 'select-none',
  text: 'min-h-5 whitespace-pre-wrap wrap-anywhere',
  same: '',
  added: 'bg-emerald-500/10',
  removed: 'bg-red-500/8',
  addedMark: 'rounded-[0.1875rem] bg-emerald-500/25 text-inherit',
  removedMark: 'rounded-[0.1875rem] bg-red-500/20 text-inherit',
  gap: 'truncate bg-foreground/3 py-0.5 pr-3 pl-11 text-foreground/65',
  note: 'px-4 pt-1 pb-3 text-muted-foreground',
  more: 'p-2',
  error:
    'mx-2 mb-2 flex gap-2 rounded-lg bg-red-500/8 px-2.5 py-2 text-red-700 dark:text-red-300 *:[svg]:mt-0.5 *:[svg]:size-4 *:[svg]:shrink-0',
  errorText: 'min-w-0 wrap-anywhere',
  actions: 'flex items-center justify-end gap-1.5 border-t border-border/60 p-3',
  progress: 'mr-auto truncate pl-1 text-[0.8125rem] text-muted-foreground tabular-nums',
} as const;
