/** Six colors in turn, so neighbors never share one. White text reads well on all of them. */
const tones =
  '[&>li:nth-child(6n+2)]:[--tone:#7c4aed] [&>li:nth-child(6n+3)]:[--tone:#0b7f5c] [&>li:nth-child(6n+4)]:[--tone:#bd4e0c] [&>li:nth-child(6n+5)]:[--tone:#cf2f78] [&>li:nth-child(6n)]:[--tone:#0c7a94]';
const grid = `grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${tones}`;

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
  /* The same in both themes. The color is its frame, its lower part, and a soft light around it. */
  card: 'group relative isolate flex min-w-0 flex-col rounded-[28px] bg-(--tone) p-1.5 text-white shadow-[0_14px_44px_-14px_color-mix(in_srgb,var(--tone)_75%,transparent)] transition-shadow duration-300 [--tone:#2c62ea] hover:shadow-[0_16px_56px_-10px_var(--tone)] [&_:focus-visible]:outline-white',
  /* Light falls on the frame from above. */
  line: 'pointer-events-none absolute inset-0 rounded-[28px] bg-[linear-gradient(rgb(255_255_255/0.3),transparent_45%)] [mask:linear-gradient(#000_0_0)_exclude,linear-gradient(#000_0_0)_content-box] p-1.5',
  /* As wide as the designs people send, so next to nothing is cut off. It melts into the color. */
  frame:
    'relative -mb-3 block aspect-[16/10] shrink-0 grow overflow-hidden rounded-t-[22px] [mask-image:linear-gradient(#000_66%,transparent_97%)]',
  body: 'relative mt-auto px-3.5 pb-3',
  picture:
    'size-full object-cover object-top transition duration-500 ease-out-soft motion-safe:group-hover:scale-[1.03]',
  video:
    'absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ease-out-soft',
  /* In the corner that designs use least. It is small, with room around it for fingers. */
  play: 'group/play absolute top-1.5 right-1.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-full',
  playFace:
    'inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 backdrop-blur-md transition duration-150 group-hover/play:bg-black/80 motion-safe:group-active/play:scale-92',
  /* Fades in over the gray frame, which waits in its size. */
  waiting: 'data-loading:opacity-0',
  letter:
    'flex size-full items-center justify-center pb-6 text-[2.5rem] font-semibold text-white/70',
  /* While the first ones load. */
  skeleton: 'flex flex-col rounded-[26px] bg-muted px-4 pt-[60%] pb-4 motion-safe:animate-pulse',
  bar: 'inline-block rounded-full bg-foreground/8 align-middle',
  softBar: 'inline-block rounded-full bg-white/20 align-middle',
  invite:
    'group flex min-h-60 grow flex-col items-center justify-center gap-1 rounded-[26px] bg-muted p-6 text-center transition-colors duration-150 hover:bg-secondary',
  inviteIcon:
    'mb-2 size-10 rounded-full bg-raised p-2.5 transition-transform duration-300 ease-spring motion-safe:group-hover:scale-110',
  trouble:
    'mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-muted py-3 pr-3 pl-5 text-small',
  again:
    'inline-flex min-h-11 cursor-pointer items-center rounded-full bg-secondary px-5 font-medium transition-colors duration-150 hover:bg-secondary/70',
  name: 'text-[1.3125rem] leading-snug font-semibold tracking-[-0.015em] wrap-anywhere',
  idea: 'mt-0.5 text-small text-pretty wrap-anywhere',
  /* One row that runs out at the right edge, so every card stays about as high as the others. */
  made: '-mx-3.5 mt-2.5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3rem),transparent)] px-3.5 py-1 after:w-6 after:shrink-0',
  chip: 'relative inline-flex min-h-8 whitespace-nowrap items-center rounded-full bg-white/14 px-3 text-caption font-medium transition-colors duration-150 hover:bg-white/24',
  foot: 'mt-1.5 flex min-h-11 items-center justify-between gap-3',
  by: 'block truncate text-small',
  visit:
    'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-white pr-3 pl-4 text-small font-medium text-[#1d1d1f] shadow-[inset_0_-2px_4px_rgb(0_0_0/0.12),0_4px_12px_rgb(0_0_0/0.18)] transition duration-150 before:absolute before:-inset-y-0.5 before:w-full relative hover:bg-[#f0f0f3]',
  arrow:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-0.5',
  counts: 'relative flex shrink-0 items-center -ml-1 gap-1 text-small tabular-nums',
  views: 'inline-flex min-h-11 items-center gap-1.5 px-1',
  countIcon: 'size-4',
  like: 'group/like inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 transition-colors duration-150 hover:bg-white/12',
  heart:
    'size-4 transition-transform duration-300 ease-spring group-aria-pressed/like:fill-white motion-safe:group-active/like:scale-75',
  failed:
    'absolute right-0 bottom-full rounded-full bg-foreground px-3 py-1.5 text-caption whitespace-nowrap text-background',
  showMore:
    'mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-muted px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:opacity-60',
  problem: 'text-small not-empty:mt-3',
  tabActions: 'mt-8 flex flex-wrap items-center justify-center gap-3',
  more: 'inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-6 font-medium transition-colors duration-200 hover:bg-secondary/70',
  quiet: 'inline-flex min-h-11 items-center px-3 text-link hover:underline',
} as const;
