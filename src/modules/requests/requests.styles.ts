const pill =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-6 font-medium disabled:cursor-default disabled:opacity-50';

export const requestsStyles = {
  page: 'mx-auto max-w-[1000px] px-gutter pt-12 pb-24 sm:pt-16',
  title: 'text-center text-headline font-medium tracking-tight text-balance outline-none!',
  lead: 'mx-auto mt-3 max-w-[34rem] text-center text-body text-balance text-muted-foreground',
  off: 'mx-auto mt-8 max-w-[34rem] rounded-[22px] bg-muted p-5 text-center text-small',
  /* The preview stays beside the form while you write. On a phone it comes below the form. */
  columns: 'mt-12 grid items-start gap-x-14 gap-y-12 lg:grid-cols-[minmax(0,1fr)_340px]',
  preview: 'lg:sticky lg:top-24',
  previewTitle: 'mb-3 text-small font-medium text-muted-foreground',

  form: 'grid gap-9',
  group: 'grid min-w-0 gap-2.5',
  groupTitle: 'mb-1 text-[1.0625rem] font-semibold tracking-tight',
  pair: 'grid items-start gap-2.5 sm:grid-cols-2',
  /* A soft filled field without lines. In use it gets darker, and its label takes the accent color. */
  field:
    'group/field relative block cursor-text rounded-[18px] bg-muted px-4 pt-2.5 pb-3 transition-colors duration-150 hover:bg-secondary/70 focus-within:bg-secondary! has-aria-invalid:bg-destructive/8',
  labelRow: 'flex items-baseline justify-between gap-4',
  label:
    'before:absolute before:inset-0 before:cursor-text text-[0.8125rem] font-medium text-muted-foreground transition-colors duration-150 group-focus-within/field:text-link group-has-aria-invalid/field:text-destructive',
  count:
    'text-[0.75rem] text-muted-foreground tabular-nums opacity-0 transition-opacity duration-150 group-focus-within/field:opacity-100',
  input:
    'relative mt-0.5 block w-full resize-none bg-transparent text-body outline-none! placeholder:text-muted-foreground/70',
  problem: 'mt-1.5 flex items-start gap-1.5 px-4 text-small text-destructive',
  problemIcon: 'mt-[0.2em] size-3.5 shrink-0',

  drop: 'group relative flex min-h-28 w-full cursor-pointer items-center gap-4 rounded-[18px] bg-muted p-3 transition-colors duration-150 hover:bg-secondary/70 has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring has-aria-invalid:bg-destructive/8 data-over:bg-secondary',
  file: 'absolute inset-0 z-10 size-full cursor-pointer opacity-0',
  thumb:
    'flex aspect-[16/10] h-22 shrink-0 items-center justify-center overflow-hidden rounded-[12px] bg-raised text-muted-foreground transition-transform duration-300 ease-out-soft data-busy:animate-pulse motion-safe:group-data-over:scale-105 motion-reduce:animate-none',
  chosen: 'size-full object-cover object-top',
  dropText: 'min-w-0 text-small text-muted-foreground',
  dropTitle: 'block text-body font-medium text-foreground',

  consent:
    'flex min-h-14 cursor-pointer items-start gap-3 rounded-[18px] bg-muted p-4 text-small transition-colors duration-150 hover:bg-secondary/70 has-aria-invalid:bg-destructive/8',
  checkbox: 'size-5 shrink-0 cursor-pointer accent-primary',
  submit: `${pill} bg-foreground text-background transition-opacity duration-150 hover:opacity-85`,
  send: 'min-h-13 w-full',
  quiet: `${pill} bg-secondary transition-colors duration-150 hover:bg-secondary/70`,
  failure:
    'flex items-start gap-2 text-small text-destructive not-empty:mt-3 not-empty:rounded-[18px] not-empty:bg-destructive/8 not-empty:p-4',
  sent: 'flex items-start gap-2 text-small text-success not-empty:mt-3 not-empty:rounded-[18px] not-empty:bg-success/10 not-empty:p-4',

  section: 'mx-auto mt-20 max-w-[640px]',
  heading: 'text-center text-[1.375rem] font-semibold tracking-tight',
  rows: 'mt-5 grid gap-2.5',
  row: 'flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-[18px] bg-muted px-4 py-3',
  reason: 'text-small text-pretty wrap-anywhere text-muted-foreground',
  status:
    'shrink-0 rounded-full bg-raised px-3 py-1 text-caption font-medium data-[status=approved]:text-success',
  bar: 'block rounded-full bg-foreground/8',

  message: 'block text-center text-small text-muted-foreground not-empty:mt-3',
  reviews: 'mt-10 grid items-start gap-5 md:grid-cols-2',
  share: 'mt-1.5 flex flex-wrap items-center gap-x-5 text-small',
  shareButton:
    'inline-flex min-h-11 cursor-pointer items-center gap-2 text-muted-foreground transition-colors duration-150 hover:text-foreground',
  shareIcon: 'size-3.5',
  review: 'rounded-[24px] bg-muted p-2',
  frame: 'block aspect-[16/10] overflow-hidden rounded-[18px] bg-secondary',
  reviewBody: 'px-2.5 pt-4 pb-2.5',
  reviewLinks: 'mt-2 flex flex-wrap gap-x-5 text-small',
  link: 'inline-flex min-h-11 items-center wrap-anywhere text-link hover:underline',
  decline: 'mt-2 *:first:*:first:bg-raised',
  decisions: 'mt-3 grid grid-cols-2 gap-2.5',
} as const;
