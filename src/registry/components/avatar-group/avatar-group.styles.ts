export const avatarGroupStyles = {
  root: 'relative w-fit',
  trigger:
    'flex cursor-pointer items-center rounded-full outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring',
  slot: 'relative -ml-3 block size-10 shrink-0 first:ml-0',
  /* The ring is the color of the page, so faces look cut out of each other. */
  face: 'flex size-10 items-center justify-center overflow-hidden bg-secondary text-sm font-semibold text-secondary-foreground ring-2 ring-background select-none *:size-full *:object-cover',
  initials: 'flex items-center justify-center',
  more: 'relative -ml-3 flex h-10 min-w-10 items-center justify-center rounded-full bg-secondary px-2.5 text-sm font-medium text-secondary-foreground ring-2 ring-background tabular-nums',
  tip: 'pointer-events-none absolute bottom-full left-0 z-10 mb-3',
  tipText:
    'block w-max -translate-x-1/2 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium text-background',
  panel:
    'absolute top-full left-1/2 z-20 mt-2 w-60 rounded-3xl border border-border bg-card p-2 text-card-foreground shadow-xl',
  long: 'max-h-72 overflow-y-auto overscroll-contain',
  person: 'flex min-h-13 items-center gap-3 rounded-2xl px-2 text-sm',
  place: 'block size-10 shrink-0',
  name: 'block font-medium',
  detail: 'block text-muted-foreground',
} as const;
