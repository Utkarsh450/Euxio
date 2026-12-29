const button =
  'inline-flex h-11 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium transition-[background-color,opacity,scale] duration-150 outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-98 aria-disabled:cursor-default aria-disabled:opacity-60';

export const pausePlanStyles = {
  root: 'w-88 max-w-full overflow-hidden rounded-[26px] bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_20px_44px_-24px_rgb(0_0_0/0.35)] ring-1 ring-border',
  inside: 'p-5',
  head: 'flex items-start justify-between gap-3',
  plan: 'font-semibold tracking-tight',
  note: 'text-sm text-muted-foreground',
  badge:
    'flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground',
  dot: 'size-1.5 rounded-full bg-success transition-colors duration-300 data-paused:bg-muted-foreground',
  label: 'mt-5 text-sm text-muted-foreground',
  next: 'mt-0.5 flex items-baseline justify-between gap-3',
  date: 'text-[1.75rem] leading-tight font-semibold tracking-tight tabular-nums',
  year: 'text-muted-foreground',
  price: 'text-sm text-muted-foreground tabular-nums',
  choices: 'mt-4 grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1',
  choice:
    'relative flex h-9 cursor-pointer items-center justify-center rounded-full text-sm font-medium whitespace-nowrap has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring',
  chosen: 'absolute inset-0 rounded-full bg-card shadow-sm ring-1 ring-border/60',
  months: 'mt-3 grid auto-cols-fr grid-flow-col gap-1.5',
  month:
    'flex flex-col items-center rounded-xl py-2 text-xs ring-1 ring-border transition-[background-color,color,box-shadow] duration-250 data-[state=next]:bg-foreground data-[state=next]:text-background data-[state=next]:ring-foreground data-[state=skipped]:bg-muted data-[state=skipped]:text-muted-foreground',
  monthName: 'font-medium',
  saving: 'mt-3 text-sm text-muted-foreground',
  actions: 'mt-4 flex gap-2',
  quiet: `${button} grow bg-muted hover:bg-foreground/12`,
  main: `${button} grow-2 bg-foreground text-background hover:opacity-88`,
  error: 'mt-3 text-sm text-destructive',
} as const;
