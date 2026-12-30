export const pictureDropStyles = {
  root: 'w-92 max-w-full',
  label: 'mb-2 text-sm font-medium',
  box: 'group/box relative aspect-3/2 overflow-hidden rounded-[18px] bg-foreground/4 transition-[background-color,scale] duration-200 has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring data-over:scale-[1.015] data-over:bg-foreground/9 motion-reduce:data-over:scale-100',
  /* Dashes of an even length, which a border can not do. */
  dashes:
    'pointer-events-none absolute inset-0 size-full text-foreground/28 transition-colors duration-200 group-data-over/box:text-foreground/70',
  input: 'sr-only',
  empty:
    'absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 text-center transition-opacity duration-200',
  icon: 'mb-2 size-7 stroke-[1.6] text-muted-foreground transition-transform duration-200 group-data-over/box:-translate-y-1 motion-reduce:group-data-over/box:translate-y-0',
  title: 'text-[0.9375rem] font-medium',
  text: 'text-sm text-muted-foreground',
  picture: 'absolute inset-0 size-full object-cover',
  frame: 'relative',
  /* 72px larger on every side, so pixels can fly past the edge. */
  canvas:
    'pointer-events-none absolute -inset-18 z-1 h-[calc(100%+9rem)] w-[calc(100%+9rem)] max-w-none',
  tools: 'absolute right-3 bottom-3 flex gap-2 transition-opacity duration-200',
  tool: 'relative inline-flex h-9 cursor-pointer items-center rounded-full bg-black/65 px-3.5 text-sm font-medium text-white outline-none backdrop-blur-md transition-colors duration-150 before:absolute before:-inset-x-0.5 before:-inset-y-1 hover:bg-black/80 focus-visible:ring-2 focus-visible:ring-white',
  problem: 'text-sm text-destructive not-empty:mt-2',
  /* While a picture is on its way, nothing else is in its place. */
  away: 'opacity-0',
  picks: 'mt-3 grid grid-cols-4 gap-3',
  pick: 'relative aspect-square w-full cursor-grab touch-none overflow-hidden rounded-[14px] outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:cursor-grabbing aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-background',
  thumb: 'pointer-events-none size-full object-cover',
} as const;
