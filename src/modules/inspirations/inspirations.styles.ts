/**
 * Six colors in turn, so neighbors never share one. `tone` is the light around a card, and `lit`
 * its bright edge.
 */
const tones = [
  '[&>li:nth-child(6n+2)]:[--tone:#7b3ff5] [&>li:nth-child(6n+2)]:[--lit:#d79bff]',
  '[&>li:nth-child(6n+3)]:[--tone:#00805a] [&>li:nth-child(6n+3)]:[--lit:#4dffb0]',
  '[&>li:nth-child(6n+4)]:[--tone:#c44a00] [&>li:nth-child(6n+4)]:[--lit:#ffb545]',
  '[&>li:nth-child(6n+5)]:[--tone:#d3246d] [&>li:nth-child(6n+5)]:[--lit:#ff94cb]',
  '[&>li:nth-child(6n)]:[--tone:#00789a] [&>li:nth-child(6n)]:[--lit:#5cecff]',
].join(' ');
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
  /* The same in both themes. Only its edge has a color, and glows. */
  card: [
    'group relative isolate flex min-w-0 flex-col rounded-[28px] p-1.5 text-white [--lit:#62d2ff] [--tone:#1f5cf5]',
    'bg-[radial-gradient(90%_30%_at_70%_0%,var(--lit),transparent),linear-gradient(color-mix(in_srgb,var(--lit)_45%,var(--tone)),var(--tone)_55%)]',
    'shadow-[inset_0_0_10px_color-mix(in_srgb,var(--lit)_80%,transparent),0_0_14px_-1px_color-mix(in_srgb,var(--lit)_60%,transparent),0_4px_48px_-4px_color-mix(in_srgb,var(--tone)_85%,transparent)]',
    'transition-shadow duration-300 hover:shadow-[inset_0_0_14px_var(--lit),0_0_22px_0_color-mix(in_srgb,var(--lit)_80%,transparent),0_4px_68px_0_var(--tone)]',
    '[&_:focus-visible]:outline-white',
  ].join(' '),
  /* The brightest place, on the upper edge. Soft enough to have no shape of its own. */
  line: 'pointer-events-none absolute -top-2 right-[8%] -z-1 h-5 w-3/5 rounded-full bg-[radial-gradient(closest-side,#fff,var(--lit)_45%,transparent)] opacity-80 blur-md transition-opacity duration-300 group-hover:opacity-100',
  inner: 'relative flex grow flex-col overflow-hidden rounded-[22px] bg-black',
  /* The picture once more, out of focus, for the glass to lie on where the picture has ended. */
  mist: 'absolute inset-0 block scale-150 blur-2xl',
  /* As wide as the designs people send, so next to nothing is cut off. */
  frame: 'relative -mb-6 block aspect-[16/10] shrink-0 grow overflow-hidden',
  /* Black glass. It starts above the text without an edge, and is dark enough for any picture. */
  body: 'relative isolate mt-auto px-3.5 pb-3 before:absolute before:inset-x-0 before:-top-14 before:bottom-0 before:-z-1 before:bg-black/82 before:backdrop-blur-xl before:[mask-image:linear-gradient(transparent,#000_3.5rem)]',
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
  chip: 'relative inline-flex min-h-8 whitespace-nowrap items-center rounded-full bg-white/12 px-3 text-caption font-medium transition-colors duration-150 hover:bg-white/20',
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
