const button =
  'inline-flex h-9 cursor-pointer items-center justify-center rounded-lg px-3.5 text-[0.8125rem] font-medium transition-[background-color,opacity,scale] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-98 aria-disabled:cursor-default aria-disabled:opacity-60';

export const pausePlanStyles = {
  root: 'w-100 max-w-full overflow-hidden rounded-[20px] bg-card text-sm text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-border',
  inside: 'p-4',
  head: 'flex items-start justify-between gap-3',
  plan: 'text-[0.9375rem] leading-5 font-medium',
  note: 'text-[0.8125rem] leading-5 text-muted-foreground',
  badge:
    'flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground',
  dot: 'size-1.5 rounded-full bg-success transition-colors duration-300 data-paused:bg-muted-foreground',
  label: 'mt-5 text-[0.8125rem] text-muted-foreground',
  next: 'mt-0.5 flex items-baseline justify-between gap-3',
  date: 'text-[1.625rem] leading-tight font-medium tracking-tight tabular-nums',
  year: 'text-muted-foreground',
  price: 'text-[0.8125rem] text-muted-foreground tabular-nums',
  choices: 'mt-4 grid auto-cols-fr grid-flow-col rounded-xl bg-muted p-0.75',
  choice:
    'relative flex h-8 cursor-pointer items-center justify-center rounded-[9px] text-[0.8125rem] font-medium whitespace-nowrap has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
  chosen:
    'absolute inset-0 rounded-[9px] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.1)] ring-1 ring-border/70 dark:bg-foreground/12',
  months:
    'mt-2 grid auto-cols-fr grid-flow-col divide-x divide-border/60 overflow-hidden rounded-xl bg-muted/60 dark:bg-background/45',
  month:
    'flex flex-col items-center gap-0.5 py-2 text-[0.8125rem] leading-4.5 text-muted-foreground tabular-nums transition-colors duration-250 data-[state=next]:bg-foreground/8 data-[state=next]:text-foreground data-[state=skipped]:line-through data-[state=skipped]:decoration-foreground/30',
  monthName: 'text-foreground',
  saving: 'mt-3 text-[0.8125rem] text-muted-foreground',
  actions: 'mt-4 flex justify-end gap-2',
  quiet: `${button} border border-border bg-card hover:bg-muted`,
  main: `${button} bg-foreground text-background hover:opacity-88`,
  error: 'mt-3 text-[0.8125rem] text-destructive',
} as const;
