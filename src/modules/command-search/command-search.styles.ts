import { tv } from 'tailwind-variants';

export const commandSearchStyles = tv(
  {
    slots: {
      trigger:
        'inline-flex size-11 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-muted text-small text-muted-foreground transition-colors duration-150 ease-standard hover:bg-secondary hover:text-foreground sm:w-56 sm:justify-start sm:px-4',
      triggerLabel: 'sr-only grow text-left sm:not-sr-only',
      shortcut: 'hidden rounded-md bg-raised px-2 py-0.5 font-sans text-caption sm:inline',
      /* It opens where the search in the header is, and the page behind it goes out of focus. */
      dialog:
        'mx-auto mt-2 mb-0 max-h-[calc(100dvh-1rem)] w-[min(calc(100%-1rem),45rem)] max-w-none overflow-visible bg-transparent p-0 text-card-foreground backdrop:bg-background/70 backdrop:backdrop-blur-md backdrop:transition-opacity backdrop:duration-200 open:flex open:flex-col open:gap-2 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0',
      field:
        'mx-auto flex w-full max-w-[45rem] shrink-0 origin-top items-center gap-3 rounded-full border-2 border-foreground/80 bg-card pr-2 pl-5 shadow-2xl shadow-black/15 transition-[max-width,opacity] duration-300 ease-out-soft motion-reduce:transition-none starting:max-w-56 starting:opacity-0',
      input:
        'h-14 w-full min-w-0 bg-transparent text-body outline-none! placeholder:text-muted-foreground sm:h-16',
      close:
        'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground',
      panel:
        'flex min-h-0 origin-top flex-col overflow-hidden rounded-[28px] border border-border/60 bg-card py-5 shadow-2xl shadow-black/15 transition-[opacity,scale,translate] delay-75 duration-250 ease-out-soft motion-reduce:transition-none starting:-translate-y-2 starting:scale-98 starting:opacity-0',
      title:
        'px-5 text-[0.6875rem] leading-5 font-medium tracking-[0.08em] text-muted-foreground uppercase sm:px-6',
      /* Both rows run out at the right edge, so you see that there is more. */
      chips:
        'mt-1.5 flex min-w-0 shrink-0 [scrollbar-width:none] gap-2 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3.5rem),transparent)] px-5 py-1 after:w-10 after:shrink-0 sm:px-6',
      chip: 'inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-muted px-4 text-small font-medium transition-colors duration-150 hover:bg-secondary aria-pressed:bg-foreground aria-pressed:text-background',
      chipCount: 'text-caption font-normal tabular-nums opacity-70',
      head: 'mt-4 flex min-h-11 shrink-0 items-center justify-between pr-3 sm:pr-4',
      clear:
        'inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-small text-muted-foreground transition-colors duration-150 hover:text-foreground',
      strip:
        'flex shrink-0 scroll-px-6 [scrollbar-width:none] gap-3 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3.5rem),transparent)] px-5 pt-1 pb-1 after:w-8 after:shrink-0 sm:px-6',
      card: 'group w-40 shrink-0 cursor-pointer sm:w-44',
      cardPicture:
        'block aspect-4/3 overflow-hidden rounded-[18px] border border-border/60 bg-background ring-foreground ring-offset-2 ring-offset-card transition-shadow duration-150 group-aria-selected:ring-2',
      cardName:
        'mt-2.5 block truncate text-small text-muted-foreground group-aria-selected:text-foreground',
      picture: 'size-full object-cover',
      list: 'min-h-0 scroll-py-2 overflow-y-auto overscroll-contain px-2 pt-1 sm:px-3',
      option:
        'group flex cursor-pointer items-center gap-3.5 rounded-[18px] p-2 aria-selected:bg-secondary',
      optionPicture:
        'block h-12 w-16 shrink-0 overflow-hidden rounded-[12px] border border-border/60 bg-background',
      name: 'block truncate font-medium',
      description:
        'block truncate text-small text-muted-foreground group-aria-selected:text-foreground',
      empty: 'block px-6 py-8 text-center text-pretty text-muted-foreground',
      icon: 'size-4.5 shrink-0',
    },
  },
  { twMerge: false },
);
