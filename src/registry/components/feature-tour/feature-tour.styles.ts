export const featureTourStyles = {
  root: 'relative',
  /* Only a ring: the page stays usable, and nobody is trapped in the tour. */
  ring: 'pointer-events-none absolute top-0 left-0 z-30 rounded-2xl ring-2 ring-foreground',
  card: 'absolute top-0 left-0 z-40 w-68 max-w-[calc(100%-1rem)] rounded-2xl bg-foreground p-4 text-background shadow-xl outline-none',
  /* Same color as the card, so it can cross to the other side unseen. */
  arrow: 'absolute top-0 left-0 size-3 rounded-[3px] bg-foreground',
  title: 'pr-8 text-sm font-semibold',
  text: 'mt-1 text-sm text-background/80',
  close:
    'absolute top-1 right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-background/70 outline-none transition-colors hover:text-background focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-inset',
  closeIcon: 'size-4',
  footer: 'mt-3 flex items-center gap-1',
  count: 'mr-auto text-xs text-background/70 tabular-nums',
  button:
    'min-h-9 cursor-pointer rounded-full px-4 text-sm font-medium outline-none transition active:scale-97 focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground',
  back: 'hover:bg-background/15',
  next: 'bg-background text-foreground',
} as const;
