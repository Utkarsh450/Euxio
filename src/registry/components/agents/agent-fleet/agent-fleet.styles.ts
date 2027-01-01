import { agentCard } from '@/registry/core/agent-status';

export const agentFleetStyles = {
  root: `${agentCard} w-full max-w-md overflow-clip text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'px-3.5 pt-2.5 pb-2',
  label: 'text-[0.9375rem] font-medium text-pretty wrap-anywhere',
  summary: 'text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  /* Rows change places here, so the browser must not scroll after one of them. */
  list: 'relative max-h-80 max-sm:max-h-64 overflow-x-clip overflow-y-auto overscroll-contain px-1.5 pb-1.5 [overflow-anchor:none] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  row: 'relative flex items-center rounded-xl bg-card pr-1 transition-[background-color] duration-150',
  rowPicks: 'hover:bg-[color-mix(in_oklab,var(--foreground)_3%,var(--card))]',
  rowSelected:
    'bg-[color-mix(in_oklab,var(--foreground)_6%,var(--card))] hover:bg-[color-mix(in_oklab,var(--foreground)_6%,var(--card))]',
  main: 'flex min-w-0 grow items-center gap-2.5 rounded-xl py-1.5 pr-1.5 pl-2 text-left',
  pick: 'cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  face: 'size-7 text-[0.8125rem]',
  words: 'block min-w-0 grow',
  top: 'flex min-h-5.5 items-center gap-2',
  name: 'min-w-0 grow truncate font-medium',
  bottom: 'flex items-baseline gap-2 text-[0.8125rem] leading-5 text-muted-foreground',
  line: 'min-w-0 grow truncate',
  /* A person has to read this one, so it may take a second line. */
  need: 'min-w-0 grow line-clamp-2 text-foreground wrap-anywhere',
  time: 'shrink-0 tabular-nums',
  track: 'mt-1 block h-0.5 overflow-hidden rounded-full bg-foreground/8',
  bar: 'block size-full origin-left rounded-full bg-[#3a62b8] transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-[#8fb0f2]',
  /* The place stays when there is no button, so the words do not move. */
  tools: 'flex w-7 shrink-0',
  tool: 'relative flex size-7 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color,opacity] duration-150 before:absolute before:-inset-y-2 before:-right-1 before:left-0 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-3.5',
  empty: 'px-3.5 pt-1 pb-4 text-muted-foreground',
} as const;
