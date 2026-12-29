export const securityCheckStyles = {
  root: 'w-100 max-w-full rounded-[20px] bg-card p-2 text-sm text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-border [--shield:var(--color-success)]',
  head: 'flex items-center gap-3 px-2.5 pt-2 pb-3',
  shield: 'h-11 shrink-0 overflow-visible',
  track: 'fill-none stroke-foreground/14',
  piece: 'fill-none stroke-(--shield)',
  check: 'fill-none stroke-card',
  title: 'text-[0.9375rem] leading-5 font-medium outline-none',
  account: 'block truncate text-[0.8125rem] leading-5 text-muted-foreground',
  count:
    'ml-auto shrink-0 self-start text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  list: 'divide-y divide-border/60 rounded-2xl bg-muted/60 px-3 dark:bg-background/45',
  issue: 'flex min-h-13 items-center gap-3 py-2',
  label: 'block leading-5 text-pretty transition-colors duration-200',
  solvedLabel: 'text-muted-foreground',
  note: 'block text-[0.8125rem] leading-4.5 text-pretty text-muted-foreground',
  solve:
    'relative ml-auto inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-[0.8125rem] font-medium transition-[background-color,scale] duration-150 outline-none before:absolute before:-inset-1.5 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-97 aria-disabled:cursor-default aria-disabled:text-muted-foreground',
  busy: 'size-3.5 motion-safe:animate-spin',
  done: 'ml-auto flex h-8 shrink-0 items-center gap-1.5 pr-1 text-[0.8125rem] text-muted-foreground *:[svg]:text-(--shield)',
  error: 'pb-2.5 text-[0.8125rem] leading-4.5 text-destructive',
} as const;
