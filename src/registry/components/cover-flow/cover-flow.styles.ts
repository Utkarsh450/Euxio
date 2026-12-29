export const coverFlowStyles = {
  /* The sides fade out softly. The light may spill over the top and the bottom. */
  root: 'relative isolate flex w-full flex-col items-center overflow-x-clip mask-no-clip select-none [--cover:9rem] [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]',
  /* One light per cover, on top of each other, so one fades into the next. */
  glow: 'pointer-events-none absolute top-[42%] left-1/2 -z-10 h-[70%] w-[calc(var(--cover)*2.6)] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0 blur-3xl transition-opacity duration-700 data-shown:opacity-60',
  stage:
    'relative flex w-full cursor-grab touch-pan-y items-center justify-center py-6 perspective-[900px] outline-none active:cursor-grabbing [&:focus-visible_[aria-current]]:ring-3 [&:focus-visible_[aria-current]]:ring-ring',
  size: 'aspect-[4/5] w-(--cover)',
  cover:
    'absolute aspect-[4/5] w-(--cover) cursor-[inherit] rounded-[calc(var(--cover)*0.1)] shadow-2xl outline-none! will-change-transform backface-hidden',
  picture:
    'pointer-events-none block size-full overflow-hidden rounded-[inherit] [&>img]:size-full [&>img]:object-cover',
  dim: 'pointer-events-none absolute inset-0 rounded-[inherit] bg-black',
  caption: 'relative h-12 w-full text-center',
  text: 'absolute inset-x-0 top-0',
  name: 'block truncate text-base font-semibold',
  detail: 'block truncate text-sm text-muted-foreground',
  dots: 'mt-1 flex',
  dot: 'group flex h-6 cursor-pointer items-center px-1 outline-none',
  mark: 'block h-1.5 w-1.5 rounded-full bg-foreground/50 transition-[width,background-color] duration-300 group-hover:bg-foreground/80 group-focus-visible:ring-2 group-focus-visible:ring-ring group-aria-current:w-5 group-aria-current:bg-foreground',
} as const;
