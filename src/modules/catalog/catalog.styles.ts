export const catalogStyles = {
  title: 'text-headline font-medium tracking-tight',
  lead: 'mt-3 max-w-[56ch] text-body text-pretty text-muted-foreground',
  /* On a phone they are one row to swipe, so the first pictures stay in sight. */
  jumps:
    'mt-6 flex gap-1.5 overflow-x-auto p-1 -m-1 [scrollbar-width:none] sm:flex-wrap sm:overflow-visible',
  jump: 'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-muted px-4 text-small whitespace-nowrap transition-colors duration-150 hover:bg-secondary lg:min-h-9 lg:px-3.5',
  count: 'text-muted-foreground tabular-nums',
  topic: 'scroll-mt-20 pt-14',
  head: 'flex flex-wrap items-baseline gap-x-3 gap-y-0.5',
  name: 'text-callout font-medium tracking-tight',
  about: 'basis-full text-small text-muted-foreground',
  grid: 'mt-5 grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5',
  card: 'group/card block rounded-[20px]',
  frame:
    'block aspect-4/3 overflow-hidden rounded-[18px] border border-border/60 bg-muted transition-colors duration-200 group-hover/card:border-foreground/30',
  picture:
    'size-full object-cover transition-transform duration-500 ease-out-soft motion-safe:group-hover/card:scale-[1.03]',
  words: 'block px-1 pt-2.5',
  cardName: 'flex items-center gap-2 text-small font-medium',
  text: 'mt-0.5 line-clamp-2 text-caption text-pretty text-muted-foreground',
  fresh:
    'rounded-full bg-[light-dark(#e2f6e8,#12301c)] px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium text-[light-dark(#0b6b2b,#5fdc85)]',
} as const;
