export const nowPlayingStyles = {
  root: 'px-6 pt-6 pb-4',
  head: 'flex items-center gap-4',
  disc: 'size-16 shrink-0 rounded-full object-cover [mask-image:radial-gradient(circle,transparent_4px,#000_4.5px)] motion-safe:animate-[spin_6s_linear_infinite]',
  words: 'min-w-0 flex-1',
  title: 'truncate text-lg font-medium tracking-[-0.015em]',
  quiet: 'mt-0.5 truncate text-[15px] opacity-60',
  bars: 'flex h-7 items-center gap-0.75 text-(--widget-tint-fill,var(--fill-red))',
  bar: 'h-full w-0.75 rounded-full bg-current',
  line: 'mt-6 flex items-center gap-3 text-xs tabular-nums',
  track:
    'group relative flex h-5 flex-1 items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-current',
  rail: 'h-1 w-full overflow-hidden rounded-full bg-current/20 transition-[height] duration-200 group-hover:h-2',
  fill: 'size-full origin-left bg-current',
  slider: 'absolute inset-0 m-0 size-full cursor-pointer touch-none opacity-0',
  buttons: 'mt-3 flex items-center justify-between px-2',
  button:
    'flex size-12 cursor-pointer items-center justify-center rounded-full outline-none transition-[scale,background-color] hover:bg-current/12 focus-visible:ring-3 focus-visible:ring-current active:scale-90',
  clock: 'opacity-60',
} as const;
