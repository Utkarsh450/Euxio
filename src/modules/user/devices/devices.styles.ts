const button =
  'inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:opacity-60';

export const devicesStyles = {
  page: 'max-w-[692px]',
  title: 'text-headline font-medium tracking-tight',
  lead: 'mt-3 text-body text-pretty text-muted-foreground',
  login: 'cursor-pointer text-link underline underline-offset-3',
  list: 'mt-8 divide-y divide-border/60 outline-none',
  row: 'flex flex-wrap items-center gap-x-4 gap-y-3 py-4',
  icon: 'flex size-11 shrink-0 items-center justify-center rounded-full bg-muted',
  text: 'min-w-0 grow basis-40',
  name: 'flex flex-wrap items-center gap-x-2 text-body font-medium',
  badge:
    'rounded-full bg-emerald-600/12 px-2.5 py-0.5 text-[13px] font-medium text-emerald-800 dark:text-emerald-300',
  activity: 'text-small text-muted-foreground',
  actions: 'mt-6 flex flex-wrap gap-3',
  button,
  message: 'mt-5 block min-h-6 text-small text-muted-foreground',
  failed: 'mt-8 flex flex-wrap items-center gap-4 rounded-[22px] bg-muted p-5 text-small',
  retry: `${button} bg-background`,
  waiting: 'mt-8 h-16 rounded-[22px] bg-muted motion-safe:animate-pulse',
} as const;
