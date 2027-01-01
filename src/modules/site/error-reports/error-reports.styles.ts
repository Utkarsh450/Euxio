export const errorReportsStyles = {
  page: 'mx-auto max-w-[760px] px-gutter pt-12 pb-24 sm:pt-16',
  title: 'text-center text-headline font-medium tracking-tight outline-none!',
  lead: 'mx-auto mt-3 max-w-[34rem] text-center text-body text-balance text-muted-foreground',
  message: 'block text-center text-small text-muted-foreground not-empty:mt-4',
  list: 'mt-10 grid gap-2.5',
  row: 'rounded-[20px] bg-muted p-4 sm:px-5',
  head: 'flex items-start justify-between gap-4',
  name: 'min-w-0 font-medium wrap-anywhere',
  times: 'shrink-0 rounded-full bg-raised px-3 py-1 text-caption font-medium tabular-nums',
  facts: 'mt-1 text-small wrap-anywhere text-muted-foreground',
  foot: 'mt-2 flex items-start justify-between gap-4',
  details: 'min-w-0 grow text-small',
  summary: 'inline-flex min-h-11 cursor-pointer items-center text-link hover:underline',
  stack:
    'mb-1 max-h-72 overflow-auto rounded-[14px] bg-raised p-3 font-mono text-caption whitespace-pre-wrap wrap-anywhere',
  button:
    'inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary/70 disabled:cursor-default disabled:opacity-50',
  more: 'mx-auto mt-6 flex',
  bar: 'block rounded-full bg-foreground/8',
} as const;
