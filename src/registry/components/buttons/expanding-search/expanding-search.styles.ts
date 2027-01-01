export const expandingSearchStyles = {
  root: 'relative max-w-full',
  field:
    'relative flex h-12 items-center overflow-hidden rounded-full bg-secondary text-secondary-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring',
  open: 'inline-flex size-12 shrink-0 cursor-pointer items-center justify-center outline-none!',
  icon: 'size-5',
  input:
    'min-w-0 grow bg-transparent py-3 text-sm outline-none! placeholder:text-secondary-foreground/75',
  close:
    'relative mr-1.5 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  closeIcon: 'size-4 transition-opacity duration-150',
  busy: 'absolute transition-opacity delay-100 duration-150',
  away: 'opacity-0 delay-0',
  spinner: 'size-4 animate-spin motion-reduce:animate-none',
  popup:
    'absolute inset-x-0 top-full z-20 mt-2 box-content origin-top overflow-hidden rounded-2xl border border-border bg-card text-sm text-card-foreground shadow-lg',
  content: 'max-h-60 overflow-y-auto overscroll-contain p-1.5',
  option: 'cursor-pointer rounded-xl px-3 py-2.5',
  active: 'bg-secondary text-secondary-foreground **:text-secondary-foreground',
  name: 'block truncate font-medium',
  detail: 'block truncate text-xs text-muted-foreground',
  message: 'px-3 py-2.5 text-muted-foreground wrap-anywhere',
  error: 'flex items-center justify-between gap-3 py-1 pr-1 pl-3 text-destructive',
  retry:
    'inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-full bg-secondary px-4 font-medium text-secondary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring',
  skeleton: 'space-y-3 p-3',
  bone: 'h-3 animate-pulse rounded-full bg-secondary motion-reduce:animate-none',
} as const;
