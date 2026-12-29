const grid = 'grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(21rem,1fr))]';

export const inspirationsStyles = {
  head: 'flex flex-wrap items-end justify-between gap-x-8 gap-y-5',
  title: 'text-title font-semibold text-balance',
  lead: 'mt-3 max-w-xl text-body text-pretty text-muted-foreground',
  suggest:
    'hover-lift inline-flex min-h-11 items-center rounded-full bg-foreground px-5 text-small font-medium text-background',
  group: 'mt-12',
  groupTitle: 'text-[1.375rem] font-semibold tracking-tight',
  grid: `mt-4 ${grid}`,
  tabGrid: `mt-6 ${grid} lg:mt-0`,
  /* As wide as the designs people send, so they show whole. The same in both themes. */
  card: 'group relative isolate flex aspect-[16/10] min-w-0 flex-col overflow-hidden rounded-[26px] bg-[#2a2a2d] text-white [&_:focus-visible]:outline-white',
  frame: 'absolute inset-0 -z-1 block',
  /* Glass over the picture, without its colors and without a hard edge. White text stays readable
     on it, even over a white picture. */
  body: 'relative isolate mt-auto px-4 pt-1.5 pb-3 before:absolute before:-inset-x-px before:-top-8 before:-bottom-px before:-z-1 before:bg-[rgb(20_20_22/0.64)] before:backdrop-blur-xl before:backdrop-grayscale before:[mask-image:linear-gradient(transparent,#000_2rem)]',
  corner:
    'absolute top-2.5 left-2.5 rounded-full bg-[rgb(20_20_22/0.62)] px-1.5 backdrop-blur-xl backdrop-grayscale',
  picture:
    'size-full object-cover object-top transition duration-500 ease-out-soft motion-safe:group-hover:scale-[1.03]',
  video:
    'absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ease-out-soft',
  /* In the corner that designs use least. It is small, with room around it for fingers. */
  play: 'group/play absolute top-1 right-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-full',
  playFace:
    'inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 backdrop-blur-md transition duration-150 group-hover/play:bg-black/80 motion-safe:group-active/play:scale-92',
  /* Fades in over the gray frame, which waits in its size. */
  waiting: 'data-loading:opacity-0',
  letter:
    'flex size-full items-center justify-center pb-14 text-[2.5rem] font-semibold text-white/70',
  /* While the first ones load. */
  skeleton:
    'flex aspect-[16/10] flex-col justify-end rounded-[26px] bg-muted p-4 motion-safe:animate-pulse',
  bar: 'inline-block rounded-full bg-foreground/8 align-middle',
  softBar: 'inline-block rounded-full bg-white/20 align-middle',
  invite:
    'group flex min-h-48 grow flex-col items-center justify-center gap-1 rounded-[26px] bg-muted p-6 text-center transition-colors duration-150 hover:bg-secondary',
  inviteIcon:
    'mb-2 size-10 rounded-full bg-raised p-2.5 transition-transform duration-300 ease-spring motion-safe:group-hover:scale-110',
  trouble:
    'mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-muted py-3 pr-3 pl-5 text-small',
  again:
    'inline-flex min-h-11 cursor-pointer items-center rounded-full bg-secondary px-5 font-medium transition-colors duration-150 hover:bg-secondary/70',
  name: 'line-clamp-2 text-[1.125rem] leading-snug font-semibold tracking-[-0.01em] wrap-anywhere',
  /* One row that runs out at the right edge, so every card stays about as high as the others. */
  made: '-mx-4 mt-1 flex [scrollbar-width:none] gap-1.5 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3rem),transparent)] px-4 py-1 after:w-6 after:shrink-0',
  chip: 'relative inline-flex min-h-8 whitespace-nowrap items-center rounded-full bg-white/12 px-3 text-caption font-medium transition-colors duration-150 hover:bg-white/20',
  foot: 'flex min-h-11 items-center justify-between gap-3',
  by: 'block truncate text-small',
  visit:
    'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-white pr-3 pl-4 text-small font-medium text-[#1d1d1f] shadow-[inset_0_-2px_4px_rgb(0_0_0/0.12),0_4px_12px_rgb(0_0_0/0.18)] transition duration-150 before:absolute before:-inset-y-0.5 before:w-full relative hover:bg-[#f0f0f3]',
  arrow:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-0.5',
  counts: 'relative flex shrink-0 items-center text-[0.8125rem] tabular-nums',
  views: 'inline-flex min-h-8 items-center gap-1.5 px-1.5',
  countIcon: 'size-4',
  like: 'group/like relative inline-flex min-h-8 min-w-9 before:absolute before:-inset-y-1.5 before:inset-x-0 cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 transition-colors duration-150 hover:bg-white/12',
  heart:
    'size-4 transition-transform duration-300 ease-spring group-aria-pressed/like:fill-white motion-safe:group-active/like:scale-75',
  failed:
    'absolute top-full left-0 mt-2 rounded-full bg-white px-3 py-1.5 text-caption whitespace-nowrap text-[#1d1d1f]',
  showMore:
    'mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-muted px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:opacity-60',
  problem: 'text-small not-empty:mt-3',
  tabActions: 'mt-8 flex flex-wrap items-center justify-center gap-3',
  more: 'inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-6 font-medium transition-colors duration-200 hover:bg-secondary/70',
  quiet: 'inline-flex min-h-11 items-center px-3 text-link hover:underline',
} as const;
