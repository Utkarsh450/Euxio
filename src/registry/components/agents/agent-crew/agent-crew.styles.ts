import { agentCard } from '@/registry/core/agent-status';

export const agentCrewStyles = {
  root: `${agentCard} mx-auto w-full overflow-clip text-sm leading-5.5`,
  head: 'relative flex h-12 w-full cursor-pointer items-center gap-3 pr-3 pl-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  faces: 'flex shrink-0',
  /* Nothing shines through, also not through a pale one that waits. */
  seat: 'rounded-full bg-card',
  face: 'size-7 text-xs ring-2 ring-card',
  waits: 'opacity-45 grayscale',
  words: 'min-w-0 grow',
  task: 'block truncate leading-5 font-medium',
  facts: 'flex gap-2 text-[0.8125rem] leading-4.5 text-muted-foreground tabular-nums',
  meters: 'flex min-w-0 grow justify-center gap-[5px]',
  meter: 'flex gap-[2px]',
  step: 'size-1.5 rounded-[1.5px] bg-foreground/12 transition-colors duration-300',
  now: 'motion-safe:animate-pulse',
  count: 'ml-auto shrink-0 font-medium tabular-nums',
  all: 'font-normal text-muted-foreground',
  arrow:
    'size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-aria-expanded/crew:rotate-180 motion-reduce:transition-none',
  list: 'relative px-2 pt-0.5 pb-2',
  row: 'relative pl-6.5',
  /* A branch from the lead to each of them. It takes the color of who works. */
  trunk: 'absolute top-0 bottom-0 left-[0.84375rem] w-px bg-border group-last/member:hidden',
  branch:
    'absolute top-0 left-[0.84375rem] h-5.5 w-3.5 rounded-bl-[10px] border-b border-l border-border transition-colors duration-300',
  member:
    'group/row flex min-h-11 w-full items-center gap-2.5 rounded-xl py-1.5 pr-2 pl-1.5 text-left outline-none transition-colors duration-150 enabled:cursor-pointer enabled:hover:bg-foreground/4 focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-foreground/4',
  name: 'block truncate leading-5 font-medium',
  doing: 'flex items-center gap-1.5 text-[0.8125rem] leading-4.5 text-muted-foreground',
  order: 'overflow-hidden',
  orderText:
    'mt-1 mr-1 mb-1.5 ml-11 rounded-xl px-3 py-2 text-[0.8125rem] leading-5 text-pretty bg-[color-mix(in_oklab,var(--who)_14%,transparent)]',
  from: 'mr-1.5 font-medium',
  strip: 'border-t border-border/70 bg-muted/60 px-3.5 py-3',
  board: 'block w-full',
  off: 'fill-foreground/8',
} as const;
