export const treeTableStyles = {
  root: 'flex w-full flex-col overflow-hidden rounded-2xl bg-card text-sm text-card-foreground ring-1 ring-border',
  head: 'grid h-10 shrink-0 items-center border-b border-border px-3 text-xs text-muted-foreground',
  number: 'truncate text-right',
  body: 'min-h-0 overflow-y-auto overscroll-contain p-1',
  /* Its height opens and closes. The line inside keeps its size, so the text never squeezes. */
  row: 'group cursor-default overflow-hidden rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  parent: 'cursor-pointer',
  line: 'grid h-10 items-center rounded-xl px-2 transition-colors group-hover:bg-secondary/50 group-focus-visible:bg-secondary/50',
  first: 'flex min-w-0 items-center gap-2',
  toggle: 'flex size-4 shrink-0 items-center justify-center text-muted-foreground',
  chevron: 'size-4 transition-transform duration-200 rtl:-scale-x-100',
  chevronOpen: 'rotate-90 rtl:-rotate-90',
  spinner:
    'size-3.5 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground motion-reduce:animate-pulse',
  icon: 'flex size-4 shrink-0 items-center justify-center text-muted-foreground *:size-full',
  name: 'truncate',
  value: 'truncate text-right text-muted-foreground tabular-nums',
  problem: 'flex h-10 items-center gap-2 px-2',
  message: 'truncate text-destructive',
  retry:
    'min-h-8 shrink-0 cursor-pointer rounded-full px-3 font-medium underline-offset-4 hover:underline',
} as const;
