export const testimonialWallStyles = {
  root: 'h-96 w-full overflow-hidden mask-y-from-85%',
  still: 'overflow-y-auto mask-none outline-none focus-visible:ring-3 focus-visible:ring-ring',
  columns: 'grid h-full items-start gap-3',
  column: 'min-w-0',
  track: 'will-change-transform',
  /* The space after the last one belongs to the set, so every set is equally tall. */
  set: 'flex flex-col gap-3 pb-3',
  card: 'rounded-2xl border border-border bg-card p-5 text-card-foreground',
  words: 'text-base leading-normal text-pretty',
  person: 'mt-4 flex items-center gap-3',
  picture:
    'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-sm font-semibold text-secondary-foreground',
  name: 'block truncate text-sm font-medium',
  about: 'block truncate text-sm text-muted-foreground',
} as const;
