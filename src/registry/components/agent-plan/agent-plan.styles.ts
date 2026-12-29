import { agentCard } from '@/registry/core/agent-status';

const tool =
  'relative flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color,opacity] duration-150 before:absolute before:-inset-y-1.5 before:inset-x-0 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-3.5';

export const agentPlanStyles = {
  root: `${agentCard} w-full max-w-md text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'flex min-h-13 items-center gap-2.5 py-2.5 pr-2.5 pl-4',
  heading: 'min-w-0 grow',
  title: 'text-[0.9375rem] font-medium text-pretty wrap-anywhere',
  count: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  toggle: `${tool} -ml-1 size-6 cursor-pointer *:[svg]:size-4`,
  chevron: 'transition-transform duration-200 motion-reduce:transition-none',
  chevronOpen: 'rotate-180',
  clip: 'overflow-clip rounded-b-[20px]',
  /* Long plans scroll, so the buttons stay in sight. */
  list: 'relative max-h-80 max-sm:max-h-46 overflow-x-clip overflow-y-auto overscroll-contain px-1.5 pb-1.5',
  row: 'group/step relative flex items-start gap-2 rounded-xl bg-card py-1.5 pr-1 pl-1.5',
  /* Once it runs, a thin line leads from step to step. */
  line: 'absolute top-9 -bottom-1 left-[1.125rem] w-px bg-border',
  number:
    'flex size-6 shrink-0 items-center justify-center rounded-md bg-foreground/5 text-[0.8125rem] font-medium text-muted-foreground tabular-nums',
  state: 'flex size-6 shrink-0 items-center justify-center',
  words: 'min-w-0 grow py-0.5',
  label: 'block w-full text-left text-pretty wrap-anywhere',
  rename:
    '-mx-1 w-[calc(100%+0.5rem)] cursor-text rounded-md px-1 outline-none hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring',
  waits: 'text-muted-foreground',
  detail: 'block text-[0.8125rem] leading-5 text-pretty text-muted-foreground wrap-anywhere',
  /* It looks like the text it replaces. 16 pixels on touch screens, or iPhones zoom in. */
  field:
    '-mx-1 block field-sizing-content w-[calc(100%+0.5rem)] resize-none rounded-md bg-transparent px-1 outline-2 outline-ring placeholder:text-muted-foreground pointer-coarse:text-base',
  tools: 'flex shrink-0 items-center',
  /* Shown when they are needed. Without a mouse they are always there. */
  remove: `${tool} cursor-pointer pointer-fine:opacity-0 pointer-fine:group-hover/step:opacity-100 pointer-fine:group-focus-within/step:opacity-100`,
  handle: `${tool} cursor-grab touch-none active:cursor-grabbing`,
  add: 'mx-1.5 mb-1.5 flex gap-2 rounded-xl py-1.5 pr-3 pl-1.5',
  addButton:
    'w-[calc(100%-0.75rem)] cursor-pointer items-center text-left text-muted-foreground outline-none transition-colors duration-150 hover:bg-foreground/4 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  plus: 'flex size-6 shrink-0 items-center justify-center *:[svg]:size-3.5',
  empty: 'px-4 pb-3 text-muted-foreground',
  removed:
    'mx-2 mb-2 flex items-center gap-2 rounded-lg bg-foreground/4 py-1 pr-1 pl-2.5 text-muted-foreground',
  removedText: 'min-w-0 grow truncate',
  error:
    'mx-2 mb-2 flex gap-2 rounded-lg bg-red-500/8 px-2.5 py-2 text-red-700 dark:text-red-300 *:[svg]:mt-0.5 *:[svg]:size-4 *:[svg]:shrink-0',
  errorText: 'min-w-0 wrap-anywhere',
  actions: 'flex items-center justify-end gap-1.5 border-t border-border/60 p-3',
} as const;
