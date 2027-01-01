export const comparisonTableStyles = {
  root: '@container w-full text-sm',
  /* Only where the others do not fit beside each other. */
  picker: 'mb-3 flex items-center gap-3 @xl:hidden',
  select:
    'h-11 min-w-0 cursor-pointer rounded-full border border-input bg-background px-4 text-base font-medium text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring',
  table: 'w-full table-fixed border-separate border-spacing-0',
  column: 'w-[34%] px-1 py-4 @xl:px-3 text-center align-bottom font-normal @xl:w-auto',
  labels: 'w-[32%] @xl:w-[34%]',
  /* Others than the picked one wait for a wider page. */
  waiting: 'hidden @xl:table-cell',
  name: 'block text-sm font-semibold text-balance wrap-anywhere @xl:text-base',
  note: 'block text-muted-foreground',
  label: 'border-t border-border py-3.5 pr-3 text-left font-normal text-pretty',
  cell: 'border-t border-border px-1.5 py-3.5 text-center text-muted-foreground',
  ours: 'border-x border-x-foreground/15 bg-foreground/5 font-medium text-foreground',
  oursTop: 'rounded-t-2xl border-t border-t-foreground/15',
  oursBottom: 'rounded-b-2xl border-b border-b-foreground/15',
  yes: 'mx-auto flex size-6 items-center justify-center',
  oursYes: 'rounded-full bg-success text-background',
  mark: 'size-4 stroke-[2.5]',
  no: 'opacity-60',
} as const;
