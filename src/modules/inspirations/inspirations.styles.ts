/** As many slim cards side by side as fit. */
const grid = 'grid gap-4 sm:grid-cols-[repeat(auto-fill,minmax(13.5rem,1fr))]';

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
  /* The same in both themes: its colors come from the picture. */
  card: 'group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[26px] bg-[#48484c] text-white shadow-[0_18px_40px_-22px_rgb(0_0_0/0.45)] [&_:focus-visible]:outline-white',
  mist: 'absolute inset-0 -z-1 block scale-150 blur-2xl brightness-110 saturate-150',
  /* A little slimmer than most designs, which lose only their margins. It ends without an edge. */
  frame:
    'relative -mb-7 block aspect-[4/3] shrink-0 grow overflow-hidden [mask-image:linear-gradient(#000_68%,transparent)]',
  /* The shade starts above the text, and keeps it readable on any color. */
  body: 'relative mt-auto px-4 pb-4 before:absolute before:inset-x-0 before:-top-14 before:bottom-0 before:-z-1 before:bg-[linear-gradient(transparent,rgb(0_0_0/0.64)_3.25rem)]',
  line: 'pointer-events-none absolute inset-0 rounded-[26px] ring-1 ring-white/12 ring-inset',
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
  skeleton: 'flex flex-col rounded-[26px] bg-muted px-4 pt-[72%] pb-4 motion-safe:animate-pulse',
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
  name: 'text-[1.1875rem] leading-snug font-semibold tracking-[-0.015em] wrap-anywhere',
  idea: 'mt-0.5 text-small text-pretty wrap-anywhere text-white/90',
  /* One row that runs out at the right edge, so every card stays about as high as the others. */
  made: '-mx-4 mt-2.5 flex [scrollbar-width:none] gap-1.5 overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-3rem),transparent)] px-4 py-1 after:w-6 after:shrink-0',
  chip: 'relative inline-flex min-h-8 whitespace-nowrap items-center rounded-full bg-white/14 px-3 text-caption font-medium transition-colors duration-150 hover:bg-white/24',
  foot: 'flex min-h-11 items-center justify-between gap-1.5',
  by: 'min-w-0 truncate text-small text-white/90',
  visit:
    'mt-1 flex min-h-11 items-center justify-between gap-3 rounded-[14px] bg-black/28 px-4 text-small font-medium ring-1 ring-white/10 transition-colors duration-150 ring-inset hover:bg-black/45',
  arrow:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-0.5',
  counts: 'relative flex shrink-0 items-center -mr-1.5 text-small text-white/90 tabular-nums',
  views: 'inline-flex min-h-11 items-center gap-1 px-1',
  countIcon: 'size-3.5',
  like: 'group/like inline-flex min-h-11 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-full px-1.5 transition-colors duration-150 hover:bg-white/12',
  heart:
    'size-4 transition-transform duration-300 ease-spring group-aria-pressed/like:fill-[#ff5c6e] group-aria-pressed/like:text-[#ff5c6e] motion-safe:group-active/like:scale-75',
  failed:
    'absolute right-0 bottom-full rounded-full bg-foreground px-3 py-1.5 text-caption whitespace-nowrap text-background',
  showMore:
    'mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-muted px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:opacity-60',
  problem: 'text-small not-empty:mt-3',
  tabActions: 'mt-8 flex flex-wrap items-center justify-center gap-3',
  more: 'inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-6 font-medium transition-colors duration-200 hover:bg-secondary/70',
  quiet: 'inline-flex min-h-11 items-center px-3 text-link hover:underline',
} as const;
