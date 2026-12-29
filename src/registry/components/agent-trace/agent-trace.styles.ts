export const agentTraceStyles = {
  root: 'w-full text-sm text-card-foreground',
  row: 'relative overflow-hidden',
  /* Joins this icon to the next one. It grows when the next step arrives. */
  rail: 'absolute top-11 -bottom-0.5 left-[1.0625rem] w-0.5 origin-top rounded-full',
  line: 'relative flex min-h-13 w-full items-center gap-3 rounded-2xl pr-2 text-left',
  openable:
    'group cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  tile: 'relative flex size-9 shrink-0 items-center justify-center rounded-xl *:[svg]:size-4.5',
  label: 'min-w-0 truncate font-medium',
  failed: 'text-destructive',
  note: 'ml-auto shrink-0 text-xs text-muted-foreground tabular-nums',
  chevron:
    'size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:text-foreground group-aria-expanded:rotate-90',
  detail: 'overflow-hidden',
  body: 'mt-0.5 mb-3 ml-12 rounded-2xl bg-muted p-3.5 text-muted-foreground wrap-anywhere',
} as const;
