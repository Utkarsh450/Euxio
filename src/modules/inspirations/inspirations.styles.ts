const grid = 'grid gap-4 sm:grid-cols-2';

export const inspirationsStyles = {
  head: 'flex flex-wrap items-end justify-between gap-x-8 gap-y-5',
  title: 'text-title font-semibold text-balance',
  lead: 'mt-3 max-w-xl text-body text-pretty text-muted-foreground',
  suggest:
    'hover-lift inline-flex min-h-11 items-center rounded-full bg-foreground px-5 text-small font-medium text-background',
  group: 'mt-12',
  groupTitle: 'text-[1.375rem] font-semibold tracking-tight',
  grid: `mt-4 ${grid} xl:grid-cols-3`,
  tabGrid: `mt-6 ${grid} lg:mt-0 xl:grid-cols-3`,
  card: 'relative flex min-w-0 flex-col rounded-[24px] bg-muted p-2',
  link: 'group flex flex-col rounded-[18px]',
  /* A card without a text is as high as its neighbors. Its picture takes the room. */
  tall: 'relative grow',
  credit: 'flex min-w-0 flex-col',
  frame:
    'relative block aspect-[16/10] overflow-hidden rounded-[18px] bg-secondary ring-1 ring-foreground/6 ring-inset',
  picture:
    'size-full object-cover object-top transition duration-500 ease-out-soft motion-safe:group-hover:scale-[1.03]',
  video:
    'absolute inset-0 size-full object-cover object-top transition-opacity duration-300 ease-out-soft',
  /* In the corner that designs use least. It is small, with room around it for fingers. */
  play: 'group/play absolute right-1 bottom-1 inline-flex size-11 cursor-pointer items-center justify-center rounded-full',
  playFace:
    'inline-flex size-8 items-center justify-center rounded-full bg-black/55 text-white ring-1 ring-white/15 backdrop-blur-md transition duration-150 group-hover/play:bg-black/80 motion-safe:group-active/play:scale-92',
  /* Fades in over the gray frame, which waits in its size. */
  waiting: 'data-loading:opacity-0',
  letter:
    'flex size-full items-center justify-center text-[2.5rem] font-semibold text-muted-foreground',
  bar: 'inline-block rounded-full bg-foreground/8 align-middle',
  invite:
    'group flex min-h-64 grow flex-col items-center justify-center gap-1 rounded-[24px] bg-muted p-6 text-center transition-colors duration-150 hover:bg-secondary',
  inviteIcon:
    'mb-2 size-10 rounded-full bg-raised p-2.5 transition-transform duration-300 ease-spring motion-safe:group-hover:scale-110',
  trouble:
    'mt-4 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-muted py-3 pr-3 pl-5 text-small',
  again:
    'inline-flex min-h-11 cursor-pointer items-center rounded-full bg-secondary px-5 font-medium transition-colors duration-150 hover:bg-secondary/70',
  cardHead: 'mt-3.5 flex items-start justify-between gap-3 px-2.5',
  name: 'min-w-0 text-body font-medium wrap-anywhere',
  idea: 'mt-0.5 px-2.5 text-small text-pretty wrap-anywhere text-muted-foreground',
  arrow:
    'mt-1.5 size-4 shrink-0 text-muted-foreground transition duration-200 ease-out-soft group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5',
  made: 'mt-3.5 flex flex-wrap gap-1.5 px-2.5',
  chip: 'inline-flex min-h-8 items-center rounded-full border border-border bg-raised px-3 text-caption font-medium transition-colors duration-150 hover:border-foreground',
  foot: 'mt-auto flex min-h-13 items-center justify-between gap-3 pt-2 pl-2.5',
  by: 'max-w-full min-w-0 truncate text-small text-muted-foreground',
  byLink:
    'relative flex max-w-full min-w-0 text-small text-muted-foreground transition-colors duration-150 before:absolute before:-inset-x-2 before:-inset-y-3 hover:text-foreground hover:underline',
  counts:
    'relative flex shrink-0 items-center gap-0.5 text-small text-muted-foreground tabular-nums',
  views: 'inline-flex min-h-11 items-center gap-1.5 px-1.5',
  countIcon: 'size-4',
  like: 'group/like inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 transition-colors duration-150 hover:bg-foreground/6 hover:text-foreground aria-pressed:text-[light-dark(#c8102e,#ff6b7a)]',
  heart:
    'size-4 transition-transform duration-300 ease-spring group-aria-pressed/like:fill-current motion-safe:group-active/like:scale-75',
  failed:
    'absolute right-0 bottom-full rounded-full bg-foreground px-3 py-1.5 text-caption whitespace-nowrap text-background',
  showMore:
    'mt-5 inline-flex min-h-11 cursor-pointer items-center rounded-full bg-muted px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary disabled:cursor-default disabled:opacity-60',
  problem: 'text-small not-empty:mt-3',
  tabActions: 'mt-8 flex flex-wrap items-center justify-center gap-3',
  more: 'inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-6 font-medium transition-colors duration-200 hover:bg-secondary/70',
  quiet: 'inline-flex min-h-11 items-center px-3 text-link hover:underline',
} as const;
