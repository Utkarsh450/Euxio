export const agentTaskStyles = {
  root: '@container relative w-full max-w-96 rounded-[1.375rem] border border-border bg-card text-sm text-card-foreground shadow-lg shadow-black/5',
  header: 'flex items-center gap-2 p-3 @xs:gap-3',
  /* Folded, the whole card opens it. Open, only the first line folds it. */
  headerOpen: 'relative z-10',
  tile: 'flex size-8 shrink-0 items-center justify-center rounded-[0.625rem] bg-[color-mix(in_oklab,currentColor_16%,transparent)] *:[svg]:size-4.5',
  toggle:
    'min-w-0 grow cursor-pointer truncate text-left font-medium outline-none after:absolute after:inset-0 after:rounded-[1.375rem] focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset',
  /* In a narrow place the title needs the room more. The number still says it. */
  bar: 'hidden h-1.5 w-14 shrink-0 overflow-hidden rounded-full bg-foreground/12 @xs:block',
  fill: 'block size-full rounded-full bg-[linear-gradient(90deg,#ff5a4f,#ffb224_55%,#30c463)]',
  percent: 'w-9 shrink-0 text-right text-muted-foreground tabular-nums',
  clip: 'overflow-clip',
  body: 'relative px-3 pb-3',
  subtasks: 'relative pb-3',
  rail: 'pointer-events-none absolute top-0 left-0 overflow-visible',
  row: 'relative flex h-8 items-center gap-2 pr-1.5 pl-11',
  dot: 'absolute top-1/2 left-0 -mt-1 -ml-1 size-2 rounded-full border-2 border-current',
  dotFull: 'bg-current',
  /* A sign in place of the dot, so it is not only the color that says it. */
  dotFailed: 'border-0',
  failedIcon: 'absolute -inset-1 size-4',
  spinner:
    'absolute -inset-1.5 rounded-full border-2 border-current/25 border-t-current motion-safe:animate-spin',
  words: 'relative min-w-0 grow truncate',
  queued: 'text-muted-foreground',
  running: 'font-medium',
  failed: 'text-destructive',
  retry:
    'flex shrink-0 items-center gap-1 text-xs text-muted-foreground tabular-nums *:[svg]:size-3.5',
  again:
    'relative shrink-0 cursor-pointer rounded-full bg-foreground/8 px-2.5 py-1 text-xs font-medium outline-none before:absolute before:-inset-2 hover:bg-foreground/12 focus-visible:ring-2 focus-visible:ring-ring',
  facts: 'flex h-7 items-center gap-4 pl-1',
  factRows: 'space-y-1.5 pl-1',
  factRow: 'flex h-6 items-center',
  factName: 'w-22 shrink-0 text-muted-foreground',
  fact: 'flex items-center gap-1.5 whitespace-nowrap',
  factIcon: 'size-4 shrink-0',
  stack: 'ml-auto flex -space-x-1.5',
  chips: 'mt-4 flex flex-wrap gap-1.5',
  chip: 'flex items-center gap-1.5 rounded-full bg-foreground/8 py-1 pr-3 pl-1 text-[0.8125rem]',
  stacked: 'size-6 ring-2 ring-card',
  menu: 'relative z-10 shrink-0',
  menuButton:
    'relative flex size-8 cursor-pointer items-center justify-center rounded-[0.625rem] text-muted-foreground outline-none before:absolute before:-inset-1.5 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-expanded:bg-muted',
  popup:
    'absolute top-full right-0 z-10 mt-1.5 min-w-40 origin-top-right rounded-2xl border border-border bg-popover p-1 text-popover-foreground shadow-xl',
  item: 'flex min-h-9 w-full cursor-pointer items-center rounded-xl px-3 text-left outline-none hover:bg-muted focus:bg-muted',
  danger: 'text-destructive',
} as const;
