export const showcaseStyles = {
  /* Clipped sideways: with very large text a closed menu would be wider than the page. */
  root: 'mx-auto overflow-x-clip max-w-[1280px] scroll-mt-20 px-gutter pt-16 lg:pt-24',
  layout:
    'mt-10 scroll-mt-20 lg:mt-20 lg:grid lg:grid-cols-[12.5rem_minmax(0,1fr)] lg:items-start lg:gap-12',
  sidebar: 'flex gap-1 lg:sticky lg:top-24 lg:flex-col',
  group:
    'relative flex min-h-11 items-center gap-3 rounded-control px-3 text-muted-foreground transition-colors duration-200 hover:text-foreground aria-[current=true]:bg-secondary aria-[current=true]:text-foreground',
  /* Three names need all the room on a phone. */
  groupIcon: 'size-4.5 shrink-0 max-sm:hidden',
  /* Masonry: `dense` puts each card in the highest free place, keeping the reading order close. */
  grid: 'mt-6 grid auto-rows-[0.5rem] grid-flow-row-dense gap-x-4 md:grid-cols-2 lg:mt-0',
  /* A menu may open over the next card. The card stays on top until its menu has closed. */
  item: 'relative z-0 mb-4 flex min-w-0 scroll-mt-24 flex-col rounded-[22px] border border-border/60 bg-muted p-2 transition-[z-index,opacity] delay-[300ms,0ms] duration-[0ms,300ms] target:outline-2 target:outline-offset-2 target:outline-ring focus-within:z-20 focus-within:delay-0 starting:opacity-0',
  demo: 'min-h-0 grow',
  /* Waits a moment, so a fast download shows no flash. */
  demoLoading:
    'size-full rounded-card bg-secondary/60 opacity-100 transition-opacity delay-150 duration-200 starting:opacity-0',
  demoFailed:
    'flex size-full items-center justify-center p-6 text-center text-small text-muted-foreground',
  caption: 'relative flex h-16 shrink-0 items-center gap-4 pt-2 pr-1 pl-3',
  text: 'min-w-0 grow',
  name: 'truncate font-medium',
  description: 'truncate text-small text-muted-foreground',
  more: 'group/more mx-auto mt-4 flex h-11 w-fit items-center gap-2 rounded-full bg-secondary px-6 font-medium transition-colors duration-200 hover:bg-secondary/70',
  moreIcon: 'size-4 transition-transform duration-200 group-hover/more:translate-x-0.5',
} as const;
