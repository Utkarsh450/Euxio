export const dataTableStyles = {
  root: 'relative flex w-full flex-col overflow-hidden rounded-3xl bg-card text-sm text-card-foreground ring-1 ring-border',
  search: 'flex h-13 shrink-0 items-center gap-3 border-b border-border px-5',
  searchIcon: 'size-4 shrink-0 text-muted-foreground',
  input: 'h-full min-w-0 grow bg-transparent outline-none! placeholder:text-muted-foreground',
  scroll:
    'min-h-0 grow overflow-auto overscroll-contain outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  room: 'pb-16',
  table: 'w-full border-separate border-spacing-0 whitespace-nowrap',
  headCell:
    'sticky top-0 z-10 h-10 border-b border-border bg-card px-3 text-left text-xs font-medium text-muted-foreground first:pl-5 last:pr-5',
  end: 'text-right',
  sort: 'group -mx-2 inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  arrow:
    'size-3.5 opacity-0 transition duration-200 group-hover:opacity-50 in-aria-[sort=ascending]:text-foreground in-aria-[sort=ascending]:opacity-100! in-aria-[sort=descending]:rotate-180 in-aria-[sort=descending]:text-foreground in-aria-[sort=descending]:opacity-100!',
  row: 'transition-colors hover:bg-secondary/40 data-selected:bg-[color-mix(in_oklab,var(--primary)_10%,transparent)]',
  cell: 'h-14 border-b border-border/60 px-3 first:pl-5 last:pr-5',
  check: 'relative flex size-5 items-center justify-center',
  /* The box is small, but the area around it also takes the click. */
  box: 'peer absolute -inset-2.5 z-1 size-10 cursor-pointer opacity-0',
  face: 'flex size-5 items-center justify-center rounded-md border-2 border-input text-transparent transition duration-150 peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-indeterminate:border-primary peer-indeterminate:bg-primary peer-indeterminate:text-primary-foreground peer-focus-visible:ring-3 peer-focus-visible:ring-ring',
  tick: 'size-3.5 stroke-3',
  empty: 'px-5 py-12 text-center text-muted-foreground',
  bar: 'absolute inset-x-0 bottom-3 z-20 mx-auto flex h-12 w-max max-w-[calc(100%-1.5rem)] items-center gap-3 rounded-full bg-foreground pr-1.5 pl-5 text-background shadow-xl',
  count: 'font-medium whitespace-nowrap',
} as const;
