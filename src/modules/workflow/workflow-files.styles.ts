export const filesStyles = {
  /* Fades out to the right and below, as if the window goes on. */
  window: 'absolute inset-0 pt-7 pl-7 mask-r-from-60% mask-b-from-55%',
  panes:
    'flex size-full rounded-tl-card border-t border-l border-border/70 bg-card shadow-[-12px_12px_40px_rgb(0_0_0/0.08)] dark:shadow-[-12px_12px_40px_rgb(0_0_0/0.35)]',
  tree: 'w-52 shrink-0 text-small text-muted-foreground',
  top: 'flex h-11 items-center border-b border-border/60 px-4',
  rows: 'p-2',
  row: 'flex h-8 items-center gap-2 px-2 whitespace-nowrap',
  /* The new folder opens its own space, so the rows below slide down. */
  fresh:
    'grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-500 ease-out-soft data-shown:grid-rows-[1fr] data-shown:opacity-100 motion-reduce:transition-none',
  freshInner: 'min-h-0 overflow-hidden',
  freshRow: 'rounded-lg bg-muted pl-6 text-foreground',
  icon: 'size-4 shrink-0',
  badge: 'rounded-md bg-link/8 px-1.5 text-caption font-medium text-link',
  bar: 'h-2 rounded-full bg-secondary',
  main: 'min-w-0 grow border-l border-border/60 bg-background',
  stack: 'relative m-4',
  pane: 'absolute top-0 left-0 w-80 rounded-control border border-border/70 bg-card opacity-0 transition-[opacity,translate] duration-400 ease-out-soft not-data-shown:translate-y-2 data-shown:opacity-100 motion-reduce:transition-none',
  paneTop: 'border-b border-border/60 px-4 py-2.5 text-caption text-muted-foreground',
  terminal: 'px-4 py-3 font-mono text-caption leading-6',
  command: 'block w-fit overflow-hidden whitespace-nowrap',
  code: 'space-y-1 px-4 py-3 font-mono text-caption text-muted-foreground',
  line: 'flex h-5 items-center gap-4',
} as const;
