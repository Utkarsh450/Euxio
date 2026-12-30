export const libraryNavStyles = {
  root: 'mx-auto max-w-[1840px] px-gutter pt-6 pb-band lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start lg:gap-10 lg:pt-8 xl:gap-12',
  /* A soft shade without an edge dims what falls behind the small names. */
  aside:
    'mb-6 lg:before:absolute lg:before:right-6 lg:before:-left-6 lg:before:inset-y-2 lg:before:-z-10 lg:before:bg-background/75 lg:before:blur-xl lg:sticky lg:top-24 lg:z-20 lg:mb-0',
  toggle:
    'flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-full bg-muted px-4 text-small font-medium lg:hidden',
  toggleArrow:
    'ml-auto size-4 text-muted-foreground transition-transform duration-200 in-aria-expanded:rotate-180',
  /* Below `lg` it opens under the button. From there on it is always there, with its own scroll. */
  nav: 'mt-2 hidden data-open:block lg:relative lg:mt-0 lg:flex lg:h-[calc(100dvh-6rem)] lg:flex-col',
  icon: 'size-4 shrink-0',

  /* Every icon has a place of its own that never moves. Only the light behind them slides. */
  parts: 'relative isolate grid shrink-0 grid-cols-5 rounded-full bg-muted p-1',
  partLight:
    'absolute inset-y-1 left-1 -z-1 w-[calc((100%-0.5rem)/5)] rounded-full bg-background shadow-sm transition-transform duration-300 ease-out-soft motion-reduce:transition-none dark:bg-secondary/70',
  part: 'flex h-11 items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=true]:text-foreground lg:h-8',
  partName: 'flex h-9 shrink-0 items-end gap-2 px-3 text-small font-medium',

  /* Names fade out at both ends, so the list never looks cut off. */
  list: 'relative pt-4 lg:-mx-3 lg:min-h-0 lg:flex-1 lg:scroll-py-10 lg:overflow-y-auto lg:overscroll-contain lg:px-3 lg:pt-4 lg:pb-5 lg:[mask-image:linear-gradient(transparent,#000_1.25rem,#000_calc(100%-2.5rem),transparent)] lg:[scrollbar-width:none]',
  topic: 'mt-7 first:mt-0',
  title:
    'flex items-center gap-2 px-3 pb-2 text-[0.6875rem] leading-5 font-medium tracking-[0.08em] text-muted-foreground uppercase',
  titleLink: 'rounded-sm transition-colors duration-150 hover:text-foreground',
  count:
    'rounded-full bg-muted px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium tracking-normal text-muted-foreground tabular-nums normal-case',
  link: 'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-full px-3 text-left text-small text-muted-foreground transition-colors duration-150 -outline-offset-3! hover:text-foreground aria-[current=page]:bg-muted aria-[current=page]:font-medium aria-[current=page]:text-foreground lg:min-h-7.5',
  tag: 'rounded-full bg-muted px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium',
  fresh:
    'rounded-full bg-[light-dark(#e2f6e8,#12301c)] px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium text-[light-dark(#0b6b2b,#5fdc85)]',

  peek: 'pointer-events-none absolute top-0 left-full z-1 ml-3 hidden w-76 flex-col floating rounded-[24px] p-1.5 shadow-2xl shadow-black/25 lg:flex',
  peekFrame: 'min-h-0 flex-1 overflow-hidden rounded-[18px]',
  peekPicture: 'size-full object-cover',
  peekText: 'flex shrink-0 items-center justify-between gap-3 px-3 pt-2.5 pb-2 text-small',
  peekTopic: 'shrink-0 text-caption text-muted-foreground',
} as const;
