export const dockStyles = {
  /* The height is fixed, so growing icons never push the page. */
  root: 'relative flex w-fit max-w-full items-end justify-center',
  bar: 'flex h-15 items-end gap-2 rounded-[22px] border border-border bg-card px-2 pb-1.75 shadow-lg',
  item: 'group relative flex shrink-0 cursor-pointer items-center justify-center rounded-[28%] bg-secondary text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring',
  icon: 'flex size-[46%] items-center justify-center *:size-full',
  label:
    'pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 translate-y-1 rounded-lg bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100',
  dot: 'absolute -bottom-1.25 size-1 rounded-full bg-foreground',
} as const;
